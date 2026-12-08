var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Auth } from '@_linked/auth/utils/auth';
import { Place } from '@_linked/schema/shapes/Place';
import { getNewIncrementalId } from '@_linked/schema/utils/Identifier';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { callable, internal } from '@_linked/server-utils/utils/callable';
import { UserAccount } from '@linked.cm/profile/shapes/UserAccount';
import { ActionDebrief } from './ActionDebrief.js';
import { ActionPlan } from './ActionPlan.js';
import { ActionSubmission } from './ActionSubmission.js';
import { PeaceGameDebrief } from './PeaceGameDebrief.js';
import { Meeting } from './Meeting.js';
import { Player } from './Player.js';
import { Team, } from './Team.js';
import { ActionTotal } from './ActionTotal.js';
import { Event } from './Event.js';
import { calculateTeamParticipation } from '../utils/teamParticipation.js';
import { isAdminEmail } from '../utils/admin.js';
import { isAdminAccount } from '../utils/teamAccess.js';
export class TeamProvider extends ShapeProvider {
    constructor() {
        super(...arguments);
        this.shape = Team;
    }
    /**
     * Add a member without an account (an offline player) to a team: the leader of that team or an
     * admin. Without a team identifier, the caller's current team.
     */
    async addTeamMate(firstName, lastName, teamIdentifier) {
        var _a;
        // check if the first name and email are provided
        if (!firstName || !lastName) {
            return {
                error: 'No first name or last name are provided',
            };
        }
        let auth = this.request.linkedAuth;
        if (!auth) {
            console.log('Must be logged in to add a team mate');
            return Auth.enforceSignedIn();
        }
        let user = auth.user;
        let teamRef = teamIdentifier === undefined || teamIdentifier === null || teamIdentifier === ''
            ? undefined
            : String(teamIdentifier);
        if (!teamRef) {
            //use the current team of the user
            const caller = await Player.select((p) => [p.currentTeam])
                .where((p) => p.equals(user))
                .one();
            teamRef = (_a = caller === null || caller === void 0 ? void 0 : caller.currentTeam) === null || _a === void 0 ? void 0 : _a.id;
        }
        const team = teamRef ? await this.getTeamById(teamRef) : undefined;
        if (!team) {
            return { error: 'Team not found' };
        }
        if (!(await this.leadsTeamOrIsAdmin(auth, team))) {
            return { error: 'Only the team leader can add members to this team' };
        }
        let newPerson = await Player.create({
            givenName: firstName,
            familyName: lastName,
            withoutAuthentication: true,
            currentTeam: { id: team.id },
        });
        let newAccount = await UserAccount.create({
            // Reference the existing Player by IRI. Passing the full create result
            // makes core interpret it as a nested Person mutation, where
            // Player-only properties such as withoutAuthentication are invalid.
            accountOf: { id: newPerson.id },
        });
        if (!newAccount) {
            console.error('Failed to create a new user account');
            return {
                error: 'Failed to create a new user account',
            };
        }
        const account = {
            ...newAccount,
            accountOf: {
                ...newAccount.accountOf,
                ...newPerson,
            },
        };
        return this.addUserToTeamForAccount({
            teamId: team,
            userAccount: account,
            removeFromOtherTeams: false,
        }).then((response) => {
            if (response) {
                return response;
            }
            else {
                return 'Failed to add user to the team';
            }
        });
    }
    async addUserToTeam(options) {
        const auth = this.request.linkedAuth;
        if (!auth) {
            return Auth.enforceSignedIn();
        }
        return this.addUserToTeamForAccount({
            ...options,
            // Never trust an account supplied by the client. A signed-in caller may
            // only change team membership for their own authenticated player.
            userAccount: {
                ...auth.userAccount,
                accountOf: auth.user,
            },
        });
    }
    async addUserToTeamForAccount(options) {
        var _a;
        console.log(`addUserToTeam`, options.teamId);
        // set default values for options
        const { teamId, userAccount, removeFromOtherTeams = false, setCurrentTeam = true, profileSetupCompleted = false, } = options;
        // get the team
        let team;
        if (teamId && teamId.id) {
            team = teamId;
        }
        else {
            team = await this.getTeamById(teamId);
        }
        if (!team) {
            console.log(`Team with id ${teamId} not found`);
            return {
                error: {
                    code: 'TEAM_NOT_FOUND',
                    message: `Team with identifier "${teamId}" not found`,
                    details: `The team you're trying to join doesn't exist`,
                    error: true,
                },
            };
        }
        // find out if the user is in event/trial mode
        const userTeams = await this.getUserTeams(userAccount.accountOf);
        const specialTeam = userTeams.find(
        // only match `/teams/event` or `/teams/trial`, NOT /event-teams/
        (team) => team.id.includes('/teams/event') || team.id.includes('/teams/trial'));
        // check if user is in trial/event mode and trying to join a specific team
        // to fixing bug user can't join to another team if already in trial/event mode
        const isJoiningGenericMode = teamId === 'trial' || teamId === 'event';
        // if user is in trial/event mode and joining any other team (numbered team or another trial/event),
        // transfer all data (ActionPlan, ActionDebrief, ActionTotal) to the new team
        // this ensures data is preserved when moving from trial/event mode to a real team
        if (specialTeam) {
            const modeType = specialTeam.id.includes('/teams/event')
                ? 'event'
                : 'trial';
            console.log(`User is in ${modeType} mode (${specialTeam.id}) and joining team (${team.id}), transferring data...`);
            // move team members to another team (this transfers ActionPlan, ActionDebrief, ActionTotal)
            await this.movePlayerToTeam(userAccount.accountOf, specialTeam.id, team.id);
            return { team, player: userAccount.accountOf };
        }
        // Numbered-team join is membership + current team only. Scores/plans stay on
        // the previous team so the new one starts empty. Data is moved only when
        // leaving trial/event (specialTeam above), or via switchCurrentTeam / admin move.
        if (setCurrentTeam) {
            const player = await Player.select((p) => {
                return [p.currentTeam];
            })
                .where((p) => {
                return p.equals(userAccount.accountOf);
            })
                .one();
            if (((_a = player === null || player === void 0 ? void 0 : player.currentTeam) === null || _a === void 0 ? void 0 : _a.id) !== team.id) {
                await Player.update({
                    currentTeam: {
                        id: team.id,
                    },
                }).for(userAccount.accountOf);
                console.log(`set current team`, team.id);
            }
        }
        if (removeFromOtherTeams) {
            //remove the user from all other teams
            for (const userTeam of userTeams) {
                if (userTeam.id !== team.id) {
                    await Team.update({
                        members: {
                            remove: {
                                id: userAccount.accountOf.id,
                            },
                        },
                    }).for(userTeam);
                    // const res2 = await Person.update(p1,{
                    //   friends: {
                    //     remove: {
                    //       id: res.friends.added[0].id,
                    //     },
                    //   },
                    // });
                }
            }
        }
        //update the team members
        await Team.update({
            members: {
                add: {
                    id: userAccount.accountOf.id,
                },
            },
        }).for(team);
        // team.members.add(user);
        // set profile completed to true if profileSetupCompleted is provided
        if (profileSetupCompleted) {
            await Player.update({
                profileSetupCompleted: true,
            }).for(userAccount.accountOf);
            console.log(`set profileSetupCompleted to true for user`, userAccount.accountOf.id);
        }
        return { team, player: userAccount.accountOf };
    }
    /**
     * Get teams of a user, with optional filtering by team type and inclusion of members.
     *
     * @param user
     * @param teamFilter
     * @param withMembers
     * @returns Team or EventTeam
     */
    async getUserTeams(user, teamFilter = 'all', withMembers = true) {
        if (!user) {
            const auth = this.request.linkedAuth;
            if (!auth) {
                throw new Error('Must be logged in to get user teams');
            }
            user = auth.user;
        }
        const teams = await Team.select((t) => {
            return [
                t.identifier,
                t.name,
                t.alternateName,
                t.image,
                t.members,
                t.attendsEvents.select((e) => [
                    e.identifier,
                    e.name,
                    e.actions,
                    e.isEventMode,
                ]),
            ];
        }).where((t) => {
            return t.members.some((member) => member.equals(user));
        });
        // remove members from teams if withMembers is false
        const resultTeams = withMembers
            ? teams
            : teams.map((team) => ({ ...team, members: [] }));
        if (teamFilter === 'event') {
            return resultTeams.filter((team) => Team.getIsEventMode(team));
        }
        else if (teamFilter === 'regular') {
            return resultTeams.filter((team) => !Team.getIsEventMode(team) &&
                team.id.includes('/teams/'));
        }
        return resultTeams; // all teams
    }
    /**
     * Assign a user as team leader by email
     *
     * @param teamId - The team identifier
     * @param accountResult - The account result containing user email
     * @returns Promise with team and user data or error
     */
    async assignUserAsTeamLeader(teamId, accountResult) {
        var _a;
        try {
            // get the team by identifier
            const team = await Team.select((t) => {
                return [t.identifier, t.name, t.teamLeader, t.members];
            })
                .where((t) => {
                return t.identifier.equals(teamId);
            })
                .one();
            if (!team) {
                console.log(`Team with id ${teamId} not found`);
                return {
                    error: `Team with identifier "${teamId}" not found`,
                };
            }
            // get the user account by email with person data
            const userAccount = await UserAccount.select((ua) => {
                return [
                    ua.email,
                    ua.accountOf.select((p) => {
                        return [p.givenName, p.familyName];
                    }),
                ];
            })
                .where((ua) => {
                return ua.email.equals(accountResult.email);
            })
                .one();
            if (!userAccount) {
                console.log(`No user account found with email ${accountResult.email}`);
                return {
                    error: `User with email "${accountResult.email}" does not exist`,
                };
            }
            // assign selected user as team leader
            const updatedTeam = await Team.update({
                teamLeader: {
                    id: userAccount.accountOf.id,
                },
            }).for(team);
            // if the user is not a member of the team yet, add them as a member
            const isUserMember = (_a = team === null || team === void 0 ? void 0 : team.members) === null || _a === void 0 ? void 0 : _a.some((member) => member.id === userAccount.accountOf.id);
            if (!isUserMember) {
                await Team.update({
                    members: {
                        add: {
                            id: userAccount.accountOf.id,
                        },
                    },
                }).for(team);
            }
            return {
                team,
                user: userAccount.accountOf,
            };
        }
        catch (error) {
            console.error('Error assigning user as team leader:', error);
            return {
                error: `Failed to assign user as team leader: ${error.message || error}`,
            };
        }
    }
    async getTeamOfUser() {
        // return team identifier from the user and members of the team
        const auth = this.request.linkedAuth;
        if (!auth) {
            console.log('Must be logged in to get team of user');
            return Auth.enforceSignedIn();
        }
        const user = auth.userAccount.accountOf;
        const teams = await Team.select((t) => [t.members]).where((t) => t.members.some((m) => m.equals({ id: user.id })));
        return teams;
        //this method the same like above
        // getUserTeams() {
        //   const auth = this.request.linkedAuth;
        //   const user = auth.userAccount.accountOf as Player;
        //   const teams = Team.getLocalInstances().filter((team) =>
        //     team.members.some((member) => member.namedNode === user.namedNode),
        //   );
        //   return teams;
        // }
        //also getTeamOf(person)
    }
    /** Every account's email, names and teams: backend use only. */
    async getAllAccounts() {
        const accounts = await UserAccount.select((a) => {
            return [
                a.email,
                a.accountOf.select((u) => {
                    return [
                        u.givenName,
                        u.familyName,
                        u.telephone,
                        u.as(Player).currentTeam,
                    ];
                }),
            ];
        });
        const results = await Promise.all(accounts.map(async (account) => {
            var _a;
            // get user teams
            const user = account.accountOf;
            const userTeams = await this.getUserTeams(user);
            const currentTeamId = (_a = user.currentTeam) === null || _a === void 0 ? void 0 : _a.id;
            // get team identifier. If have name, use name. If not, use identifier
            // Example: 350, 351*, 352, Boulder Peace Walk
            const teamIdentifiers = userTeams
                .map((team) => {
                return team.id === currentTeamId
                    ? team.name || team.identifier + '*'
                    : team.name || team.identifier;
            })
                .join(', ');
            return {
                email: account.email,
                firstName: user.givenName,
                lastName: user.familyName,
                teamIdentifier: teamIdentifiers,
                userAccount: {
                    id: account.id,
                    accountOf: {
                        id: user.id,
                    },
                },
            };
        }));
        return results;
    }
    async getTeamOf(person) {
        return await Team.select()
            .where((t) => t.members.some((m) => m.equals({ id: person.id })))
            .one();
    }
    async getCurrentTeamOf(player) {
        var _a;
        const auth = this.request.linkedAuth;
        if (!auth) {
            console.log('Must be logged in to get the current team');
            return Auth.enforceSignedIn();
        }
        // get the player and their current team with members
        const existingPlayer = await Player.select((p) => {
            return [
                p.currentTeam.select((t) => {
                    return [
                        t.identifier,
                        t.name,
                        t.teamLeader,
                        t.members.select((m) => {
                            return [m.givenName, m.familyName];
                        }),
                    ];
                }),
            ];
        })
            .where((p) => {
            return p.equals(player);
        })
            .one();
        // filter out admin account from team members
        let filteredMembers = [];
        if ((_a = existingPlayer === null || existingPlayer === void 0 ? void 0 : existingPlayer.currentTeam) === null || _a === void 0 ? void 0 : _a.members) {
            // find the accounts and persons of people who use ADMIN_EMAIL as their email
            const adminAccounts = await UserAccount.select((u) => [
                u.accountOf,
            ]).where((u) => {
                return u.email.equals(process.env.ADMIN_EMAIL);
            });
            // filter team members by excluding admin email
            filteredMembers = existingPlayer.currentTeam.members.filter((member) => {
                return !adminAccounts.some((admin) => admin.accountOf.id === member.id);
            });
        }
        return {
            team: {
                id: existingPlayer.currentTeam.id,
                identifier: existingPlayer.currentTeam.identifier,
                name: existingPlayer.currentTeam.name,
                teamLeader: existingPlayer.currentTeam.teamLeader,
            },
            members: filteredMembers,
        };
    }
    /**
     * Returns the first team where the current logged-in user is the team leader.
     * If the user is not logged in, it enforces authentication.
     * If the user leads no teams, returns null.
     *
     * @returns {Promise<TeamResult>} An object containing team identifier, name, and teamLeader, or null if none found.
     */
    async getTeamLeader() {
        const auth = this.request.linkedAuth;
        if (!auth) {
            console.warn('Must be logged in to get the team leader');
            return Auth.enforceSignedIn();
        }
        const user = auth.user;
        // get all teams where the current user is set as the teamLeader
        const teams = await Team.select((t) => {
            return [t.identifier, t.name, t.teamLeader];
        }).where((t) => {
            return t.teamLeader.equals({
                id: user.id,
            });
        });
        return teams.length > 0 ? teams[0] : null;
    }
    async isUserTeamLeaderOnCurrentTeam() {
        var _a;
        const auth = this.request.linkedAuth;
        if (!auth) {
            console.warn('Must be logged in to check if user is team leader');
            return Auth.enforceSignedIn();
        }
        const user = auth.user;
        // query the player's current team and check if the user is the team leader
        const player = await Player.select((p) => [
            p.currentTeam.select((t) => [t.teamLeader]),
        ])
            .where((p) => {
            return p.equals(user);
        })
            .one();
        if (!((_a = player === null || player === void 0 ? void 0 : player.currentTeam) === null || _a === void 0 ? void 0 : _a.teamLeader)) {
            return false;
        }
        // check if the teamLeader equals the current user
        return player.currentTeam.teamLeader.id === user.id;
    }
    // TODO: disable for now, because not used on FE
    // createTeamMeeting(form) {
    //   let team = this.getTeamLeader();
    //   if (team) {
    //     let address = new Place();
    //     let newMeeting = new Meeting();
    //     newMeeting.name = form.action;
    //     newMeeting.meetingType = form.meetingType;
    //     newMeeting.startDate = new Date(form.date);
    //     if (form.place) {
    //       if (form.place instanceof AdministrativeArea) {
    //         address.name = form.place.name;
    //         address.latitude = form.place.latitude;
    //         address.longitude = form.place.longitude;
    //         address.save();
    //       } else {
    //         address.name = form.place;
    //         address.save();
    //       }
    //     }
    //     newMeeting.location = address;
    //     newMeeting.save();
    //     if (newMeeting) {
    //       team.meetings.add(newMeeting);
    //     } else {
    //       console.error('newMeeting is undefined or not properly saved.');
    //       // Handle the issue as appropriate
    //     }
    //     return {newMeeting, team};
    //   }
    // }
    async getTeamMeeting() {
        let teamMeeting = await Meeting.selectAll();
        if (teamMeeting) {
            let place = await Place.selectAll();
            return { teamMeeting, place };
        }
    }
    async getTeamMembersByTeamId(teamIdentifier) {
        let teams = await Team.select((t) => t.members.select((m) => {
            return [m.givenName, m.familyName];
        })).where((t) => t.identifier.equals(teamIdentifier));
        if (teams.length > 0) {
            return teams[0];
        }
    }
    /**
     * Get team by identifier or id
     *
     * @param teamIdentifier
     * @returns
     */
    async getTeamById(teamIdentifier) {
        if (typeof teamIdentifier !== 'string') {
            console.warn('Team identifier must be a string:' + teamIdentifier);
            return;
        }
        const team = await Team.select((t) => {
            return [t.identifier, t.name, t.teamLeader, t.members];
        })
            .where((t) => {
            return t.identifier
                .equals(teamIdentifier)
                .or(t.equals({ id: teamIdentifier }));
        })
            .one();
        if (!team) {
            console.warn('Team not found:' + teamIdentifier);
            return;
        }
        return team;
    }
    static teamToGroupId(identifier) {
        // return existingTeam;
    }
    async createTeam(eventId) {
        const auth = this.request.linkedAuth;
        // check if the user is authenticated as person and then create a team if not already exists
        if (!auth || !auth.userAccount) {
            console.warn('Must be logged in to create a team');
            return Auth.enforceSignedIn();
        }
        const account = auth.userAccount;
        const user = auth.user;
        // Auth.accountType is the class accounts are stored as (an email registration is a
        // sioc:UserAccount, not the profile subclass).
        const existingAccount = await Auth.accountType.select((u) => {
            return [u.email, u.accountOf];
        })
            .where((u) => {
            return u.equals(account);
        })
            .one();
        if (!existingAccount) {
            return {
                error: 'User not found',
            };
        }
        // A bare guest session (no email, no telephone) cannot start a team: guests are free, so
        // team numbers could be used up without limit.
        if (!existingAccount.email) {
            const person = await Player.select((p) => [p.telephone])
                .where((p) => p.equals(user))
                .one();
            if (!(person === null || person === void 0 ? void 0 : person.telephone)) {
                return {
                    error: 'Register with an email address or telephone number to start a team.',
                };
            }
        }
        // if user as a admin, has ability to create unlimited teams
        // if not, user can only create one team
        if (!isAdminEmail(existingAccount.email, { builtIn: true })) {
            // check if the user is already team leader of a team, if so return an error instead.
            const existingTeam = await Team.select((t) => {
                return [t.identifier, t.teamLeader];
            })
                .where((t) => {
                return t.teamLeader.equals(user);
            })
                .one();
            if (existingTeam) {
                return {
                    error: 'You can only create one team.',
                };
            }
        }
        // get event: use eventId if provided, otherwise default to peace-game-community
        let event = null;
        if (eventId) {
            event = await Event.getOne(eventId);
            if (!event) {
                return {
                    error: `Event with identifier "${eventId}" not found`,
                };
            }
        }
        else {
            // no eventId: add team to default peace-game-community event
            event = await Event.getOne('peace-game-community');
        }
        // create a new team
        const newId = (await getNewIncrementalId(Team)).toString();
        const teamData = {
            __id: `${process.env.DATA_ROOT + '/teams/' + newId}`,
            identifier: newId,
            teamLeader: user,
            members: [{ id: user.id }],
        };
        // add event if we have one (from eventId or default peace-game-community)
        if (event) {
            teamData.attendsEvents = [{ id: event.id }];
        }
        try {
            const newTeam = await Team.create(teamData);
            if (!newTeam) {
                return {
                    error: 'Error creating team ' + newId,
                };
            }
            // A newly created team becomes the leader's active team. Without this,
            // event-scoped pages such as Peace Game Debrief cannot resolve a team.
            await Player.update({
                currentTeam: {
                    id: newTeam.id,
                },
            }).for(user);
            return { user, team: newTeam };
        }
        catch (err) {
            console.error('Error creating team:', err);
            return {
                error: `Failed to create team: ${err instanceof Error ? err.message : String(err)}`,
            };
        }
    }
    /**
     * Get statistics about teams
     * This include Teams and EventTeams
     *
     * @returns
     */
    async getTeamStatistics() {
        // const numTeams = Team.getLocalInstances().size;
        const numTeams = (await Team.select()).length;
        const lastTeamCreated = (await getNewIncrementalId(Team)) - 1;
        return { numTeams, lastTeamCreated };
    }
    // get all team identifier
    // TODO: review can we remove this and use ``getAllTeams`` instead?
    async getAllTeamsIdentifiers() {
        const teams = await Team.select((t) => {
            return [t.identifier];
        });
        return teams;
    }
    // get all teams
    async getAllTeams() {
        const teams = await Team.select((t) => {
            return [t.identifier, t.name];
        });
        return teams;
    }
    /**
     * Builds Team Progress for the requested or current team. Event action
     * metadata keeps zero-score actions visible and avoids client N+1 queries.
     */
    async getTeamParticipation(team) {
        const auth = this.request.linkedAuth;
        if (!auth) {
            console.warn('Must be logged in to get team participation');
            return Auth.enforceSignedIn();
        }
        let requestedTeam = team;
        if (!team) {
            const currentTeamResult = await this.getCurrentTeamOf(auth.user);
            if (!currentTeamResult) {
                console.warn('No current team found for user');
                return {};
            }
            requestedTeam = currentTeamResult.team;
        }
        const targetTeam = (await Team.select((t) => {
            return [
                t.members,
                t.attendsEvents.select((e) => [
                    e.identifier,
                    e.name,
                    e.actions.select((action) => ({
                        name: action.name,
                        identifier: action.identifier,
                        category: action.category,
                        image: action.image.select((image) => ({
                            contentUrl: image.contentUrl,
                        })),
                    })),
                    e.isEventMode,
                ]),
            ];
        })
            .where((t) => {
            return t.equals(requestedTeam);
        })
            .one());
        if (!targetTeam) {
            console.warn('Team not found or has no members');
            return {};
        }
        const teamMembers = new Set((targetTeam.members || []).map((member) => member.id));
        // early return if no team members
        if (teamMembers.size === 0) {
            console.warn('No team members found');
            return {};
        }
        // Query only this team's totals; scanning all actions/totals is expensive
        // and can incorrectly include participation belonging to another team.
        const actionScores = await ActionTotal.select((ts) => {
            return [
                ts.team,
                ts.creator.select((c) => {
                    return [c.accountOf];
                }),
                ts.score,
                ts.action,
            ];
        }).where((ts) => {
            return ts.team.equals(targetTeam);
        });
        return calculateTeamParticipation(teamMembers, actionScores.map((actionScore) => {
            var _a, _b, _c;
            return ({
                creatorId: (_b = (_a = actionScore.creator) === null || _a === void 0 ? void 0 : _a.accountOf) === null || _b === void 0 ? void 0 : _b.id,
                actionId: (_c = actionScore.action) === null || _c === void 0 ? void 0 : _c.id,
                score: actionScore.score,
            });
        }), (targetTeam.attendsEvents || []).flatMap((event) => event.actions || []));
    }
    /**
     * Move a player from one team to another (the admin page): admins only. The move itself is
     * `movePlayerToTeam`.
     */
    async moveTeamMembersToAnotherTeam(user, teamId, newTeamId) {
        const auth = this.request.linkedAuth;
        if (!(auth === null || auth === void 0 ? void 0 : auth.userAccount)) {
            return Auth.enforceSignedIn();
        }
        if (!(await isAdminAccount(auth.userAccount))) {
            return { error: 'Only admins can move players between teams' };
        }
        return this.movePlayerToTeam(user, String(teamId), String(newTeamId));
    }
    /**
     * move team members to another team
     * all ActionTotal, ActionPlan, ActionDebrief, ActionSubmission, and PeaceGameDebrief data will be moved to the new team
     * and last a new team will update the current team
     */
    async movePlayerToTeam(user, teamId, newTeamId) {
        var _a;
        // TODO: should we query get the users here? or should we pass the user from parameter?
        const player = await Player.select((p) => {
            return [
                p.givenName,
                p.familyName,
                p.withoutAuthentication,
                p.currentTeam,
            ];
        })
            .where((p) => {
            return p.equals(user);
        })
            .one();
        if (!player) {
            console.warn(`User not found with id ${user.id}`);
            return;
        }
        const account = await Auth.accountType.select((u) => {
            return [u.accountOf];
        })
            .where((u) => {
            return u.accountOf.equals(player);
        })
            .one();
        if (!account) {
            console.warn(`User account not found for user with id ${player.id}`);
            return;
        }
        const team = await this.getTeamById(teamId);
        const newTeam = await this.getTeamById(newTeamId);
        if (!team || !newTeam) {
            console.log('Team not found');
            return {
                error: 'Team not found',
            };
        }
        const newTeamWithEvents = await Team.select((t) => {
            return [t.attendsEvents];
        })
            .where((t) => t.equals(newTeam))
            .one();
        const targetEvent = (_a = newTeamWithEvents === null || newTeamWithEvents === void 0 ? void 0 : newTeamWithEvents.attendsEvents) === null || _a === void 0 ? void 0 : _a[0];
        const targetEventUpdate = (targetEvent === null || targetEvent === void 0 ? void 0 : targetEvent.id)
            ? {
                event: {
                    id: targetEvent.id,
                },
            }
            : {};
        // get ALL ActionTotals by user and team (user can have multiple for different actions)
        const actionScores = await ActionTotal.select((t) => {
            return [t.score, t.action, t.team, t.creator, t.event];
        }).where((t) => {
            return t.team.equals(team) && t.creator.equals(account);
        });
        // get ALL ActionPlans by user and team (user can have multiple for different actions)
        const actionPlans = await ActionPlan.select((a) => {
            return [a.team, a.creator, a.event];
        }).where((a) => {
            return a.team.equals(team) && a.creator.equals(account);
        });
        // get ALL ActionDebriefs by user and team (user can have multiple for different actions)
        const actionDebriefs = await ActionDebrief.select((a) => {
            return [a.team, a.creator, a.event];
        }).where((a) => {
            return a.team.equals(team) && a.creator.equals(account);
        });
        // get ALL ActionSubmissions by user and team
        const actionSubmissions = await ActionSubmission.select((g) => {
            return [g.team, g.agent, g.event];
        }).where((g) => {
            return g.team.equals(team) && g.agent.equals(player);
        });
        // get ALL PeaceGameDebriefs by user and team
        const peaceGameDebriefs = await PeaceGameDebrief.select((p) => {
            return [p.team, p.creator, p.event];
        }).where((p) => {
            return p.team.equals(team) && p.creator.equals(account);
        });
        // transfer ALL ActionTotals to new team
        if (actionScores && actionScores.length > 0) {
            console.log(`Transferring ${actionScores.length} ActionTotal(s) from team ${team.id} to ${newTeam.id}`);
            for (const actionScore of actionScores) {
                await ActionTotal.update({
                    team: {
                        id: newTeam.id,
                    },
                    ...targetEventUpdate,
                }).for(actionScore);
            }
        }
        else {
            console.log(`No action totals found for user ${player.id} and team ${team.id}`);
        }
        // transfer ALL ActionPlans to new team
        if (actionPlans && actionPlans.length > 0) {
            console.log(`Transferring ${actionPlans.length} ActionPlan(s) from team ${team.id} to ${newTeam.id}`);
            for (const actionPlan of actionPlans) {
                await ActionPlan.update({
                    team: {
                        id: newTeam.id,
                    },
                    ...targetEventUpdate,
                }).for(actionPlan);
            }
        }
        else {
            console.log(`No action plans found for user ${player.id} and team ${team.id}`);
        }
        // transfer ALL ActionDebriefs to new team
        if (actionDebriefs && actionDebriefs.length > 0) {
            console.log(`Transferring ${actionDebriefs.length} ActionDebrief(s) from team ${team.id} to ${newTeam.id}`);
            for (const actionDebrief of actionDebriefs) {
                await ActionDebrief.update({
                    team: {
                        id: newTeam.id,
                    },
                    ...targetEventUpdate,
                }).for(actionDebrief);
            }
        }
        else {
            console.log(`No action debriefs found for user ${player.id} and team ${team.id}`);
        }
        // transfer ALL ActionSubmissions to new team
        if (actionSubmissions && actionSubmissions.length > 0) {
            console.log(`Transferring ${actionSubmissions.length} ActionSubmission(s) from team ${team.id} to ${newTeam.id}`);
            for (const actionSubmission of actionSubmissions) {
                await ActionSubmission.update({
                    team: {
                        id: newTeam.id,
                    },
                    ...targetEventUpdate,
                }).for(actionSubmission);
            }
        }
        else {
            console.log(`No action submissions found for user ${player.id} and team ${team.id}`);
        }
        // transfer ALL PeaceGameDebriefs to new team
        if (peaceGameDebriefs && peaceGameDebriefs.length > 0) {
            console.log(`Transferring ${peaceGameDebriefs.length} PeaceGameDebrief(s) from team ${team.id} to ${newTeam.id}`);
            for (const peaceGameDebrief of peaceGameDebriefs) {
                await PeaceGameDebrief.update({
                    team: {
                        id: newTeam.id,
                    },
                    ...targetEventUpdate,
                }).for(peaceGameDebrief);
            }
        }
        else {
            console.log(`No peace game debriefs found for user ${player.id} and team ${team.id}`);
        }
        // set current team to player
        const updateUser = await Player.update({
            currentTeam: {
                id: newTeam.id,
            },
        }).for(player);
        // add user to new team members
        const addUserToNewTeam = await Team.update({
            members: {
                // @ts-ignore
                add: { id: player.id },
            },
        }).for(newTeam);
        // remove user from old team members
        const removeUserFromOldTeam = await Team.update({
            members: {
                remove: { id: player.id },
            },
        }).for(team);
        return {
            user: player,
            team: newTeam,
        };
    }
    async addUserToAction() {
        const auth = this.request.linkedAuth;
        if (!auth) {
            return Auth.enforceSignedIn();
        }
        return {
            player: auth.user,
        };
    }
    /**
     * Remove a member from a team: the team's leader, the member themself, or an admin.
     *
     * @param user the member to remove
     * @param teamId the team's identifier or IRI
     */
    async removeTeamMate(user, teamId) {
        var _a;
        const auth = this.request.linkedAuth;
        if (!(auth === null || auth === void 0 ? void 0 : auth.userAccount)) {
            return Auth.enforceSignedIn();
        }
        if (!(user === null || user === void 0 ? void 0 : user.id)) {
            return { error: 'No member given' };
        }
        const team = await this.getTeamById(String(teamId));
        if (!team) {
            return { error: 'Team not found' };
        }
        if (user.id !== ((_a = auth.user) === null || _a === void 0 ? void 0 : _a.id) && !(await this.leadsTeamOrIsAdmin(auth, team))) {
            return { error: 'Only the team leader can remove members from this team' };
        }
        return this.removeTeamMember(user, team.id);
    }
    /**
     * Take a player out of a team's members (account removal, the admin's user deletion, and
     * `removeTeamMate` once it has checked the caller).
     */
    async removeTeamMember(user, teamId) {
        var _a;
        const team = await this.getTeamById(String(teamId));
        if (!team) {
            console.log('Team not found');
            return {
                error: 'Team not found',
            };
        }
        // remove user from team members
        await Team.update({
            members: {
                // @ts-ignore
                remove: {
                    id: user.id,
                },
            },
        }).for(team);
        // A player removed from the team they play under no longer plays under it.
        const player = await Player.select((p) => [p.currentTeam])
            .where((p) => p.equals({ id: user.id }))
            .one();
        if (((_a = player === null || player === void 0 ? void 0 : player.currentTeam) === null || _a === void 0 ? void 0 : _a.id) === team.id) {
            await Player.update({ currentTeam: null }).for({ id: user.id });
        }
        console.log(`user ${user.id} has been remove from team`, team.id);
        return true;
    }
    /** True when the caller leads `team` or is an admin. */
    async leadsTeamOrIsAdmin(auth, team) {
        var _a, _b;
        const leaderId = (_a = team === null || team === void 0 ? void 0 : team.teamLeader) === null || _a === void 0 ? void 0 : _a.id;
        if (leaderId && leaderId === ((_b = auth === null || auth === void 0 ? void 0 : auth.user) === null || _b === void 0 ? void 0 : _b.id))
            return true;
        return isAdminAccount(auth === null || auth === void 0 ? void 0 : auth.userAccount);
    }
    /**
     * Rename a team (the admin page): admins only.
     *
     * @returns the team with its new name, or `{error}`
     */
    async renameTeam(teamId, name) {
        const auth = this.request.linkedAuth;
        if (!(auth === null || auth === void 0 ? void 0 : auth.userAccount)) {
            return Auth.enforceSignedIn();
        }
        if (!(await isAdminAccount(auth.userAccount))) {
            return { error: 'Only admins can rename teams' };
        }
        const trimmed = typeof name === 'string' ? name.trim() : '';
        if (!trimmed) {
            return { error: 'No team name given' };
        }
        const team = await this.getTeamById(String(teamId));
        if (!team) {
            return { error: 'Team not found' };
        }
        await Team.update({ name: trimmed }).for(team);
        return { ...team, name: trimmed };
    }
    /**
     * Set the team the caller plays under, among the teams they are a member of. Only the current
     * team changes: memberships and totals stay where they are (`switchCurrentTeam` moves them).
     *
     * @param teamId the team's IRI or identifier
     */
    async selectCurrentTeam(teamId) {
        var _a, _b;
        const auth = this.request.linkedAuth;
        if (!(auth === null || auth === void 0 ? void 0 : auth.userAccount)) {
            return Auth.enforceSignedIn();
        }
        const user = auth.user;
        const userTeams = await this.getUserTeams(user, 'all', false);
        const target = userTeams.find((team) => team.id === teamId || team.identifier === teamId);
        if (!target) {
            return {
                error: {
                    code: 'TEAM_NOT_FOUND',
                    message: 'Team not found or you are not a member of this team',
                },
            };
        }
        await Player.update({
            currentTeam: {
                id: target.id,
            },
        }).for(user);
        // keep the session's copy of the player in step, as switchCurrentTeam does
        const updatedAuth = await ((_b = (_a = this.request.linkedAuth).updateSessionData) === null || _b === void 0 ? void 0 : _b.call(_a, {
            user: {
                ...user,
                currentTeam: { id: target.id },
            },
        }));
        return { team: target, updatedAuth };
    }
    /**
     * Switch user's current team
     * @param teamId - The ID of the team to switch to
     * @returns Updated user data with new current team
     */
    async switchCurrentTeam(teamId) {
        var _a;
        const auth = this.request.linkedAuth;
        if (!auth || !auth.userAccount) {
            console.warn('Must be logged in to switch teams');
            return Auth.enforceSignedIn();
        }
        const userAccount = auth.userAccount;
        const user = userAccount.accountOf;
        // Get user's current team before switching
        const player = await Player.select((p) => {
            return [p.currentTeam];
        })
            .where((p) => {
            return p.equals(user);
        })
            .one();
        const previousTeamId = (_a = player === null || player === void 0 ? void 0 : player.currentTeam) === null || _a === void 0 ? void 0 : _a.id;
        // Check if the target team exists and user is a member
        const userTeams = await this.getUserTeams(user);
        const targetTeam = userTeams.find((team) => team.id === teamId);
        if (!targetTeam) {
            return {
                error: {
                    code: 'TEAM_NOT_FOUND',
                    message: 'Team not found or you are not a member of this team',
                    details: `Cannot switch to team ${teamId} - team not found or access denied`,
                },
            };
        }
        // Transfer ActionTotals if switching to a different team
        if (previousTeamId && previousTeamId !== teamId) {
            console.log(`User switching from team ${previousTeamId} to ${teamId}, transferring ActionTotals...`);
            // Transfer all ActionTotals, ActionPlans, ActionDebriefs to new team
            await this.movePlayerToTeam(user, previousTeamId, teamId);
            // Note: moveTeamMembersToAnotherTeam already updates currentTeam and session
            return {
                user: user,
                team: targetTeam,
                updatedAuth: auth,
            };
        }
        // If no previous team or same team, just update currentTeam
        const updatedUser = await Player.update({
            currentTeam: {
                id: targetTeam.id,
            },
        }).for(user);
        // Synchronize with session
        const updatedAuth = await this.request.linkedAuth.updateSessionData({
            user: {
                ...user,
                currentTeam: targetTeam,
            },
        });
        return {
            user: updatedUser,
            team: targetTeam,
            updatedAuth,
        };
    }
}
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "addTeamMate", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "addUserToTeam", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "addUserToTeamForAccount", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "getUserTeams", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "assignUserAsTeamLeader", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "getAllAccounts", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "getTeamLeader", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "isUserTeamLeaderOnCurrentTeam", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "getAllTeams", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "moveTeamMembersToAnotherTeam", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "movePlayerToTeam", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "addUserToAction", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "removeTeamMate", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "removeTeamMember", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "leadsTeamOrIsAdmin", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "renameTeam", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TeamProvider.prototype, "selectCurrentTeam", null);
//# sourceMappingURL=TeamProvider.js.map