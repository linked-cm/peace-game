import { UserAccountData, UserData } from '@_linked/auth/types/auth';
import { Person } from '@_linked/schema/shapes/Person';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { type AccountsResult, Team, type TeamParticipation, type TeamResult, type TeamWithEvents } from './Team.js';
import { Event } from './Event.js';
type AssignUserAsTeamLeaderResult = {
    team: TeamResult;
    user: UserData;
} | {
    error: string;
};
type AddUserToTeamOptions = {
    teamId: string | QResult<Team>;
    userAccount: UserAccountData;
    removeFromOtherTeams?: boolean;
    setCurrentTeam?: boolean;
    profileSetupCompleted?: boolean;
};
export declare class TeamProvider extends ShapeProvider {
    shape: typeof Team;
    /**
     * Add a member without an account (an offline player) to a team: the leader of that team or an
     * admin. Without a team identifier, the caller's current team.
     */
    addTeamMate(firstName: string, lastName: string, teamIdentifier?: string | number): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        error: {
            code: string;
            message: string;
            details: string;
            error: boolean;
        };
        team?: undefined;
        player?: undefined;
    } | {
        team: {
            id: string;
        };
        player: {
            id: string;
        };
        error?: undefined;
    } | "Failed to add user to the team" | {
        error: string;
    }>;
    addUserToTeam(options: AddUserToTeamOptions): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        error: {
            code: string;
            message: string;
            details: string;
            error: boolean;
        };
        team?: undefined;
        player?: undefined;
    } | {
        team: {
            id: string;
        };
        player: {
            id: string;
        };
        error?: undefined;
    }>;
    private addUserToTeamForAccount;
    /**
     * Get teams of a user, with optional filtering by team type and inclusion of members.
     *
     * @param user
     * @param teamFilter
     * @param withMembers
     * @returns Team or EventTeam
     */
    getUserTeams(user?: UserData, teamFilter?: 'all' | 'regular' | 'event', withMembers?: boolean): Promise<{
        members: any[];
        identifier: string;
        id: string;
        name: string;
        alternateName: string;
        attendsEvents: QResult<Team, {} & {
            identifier: string;
        } & {
            id: string;
        } & {
            name: string;
        } & {
            actions: QResult<Event, {}>[];
        } & {
            isEventMode: boolean;
        } & {
            isEventMode: boolean;
        }>[];
    }[]>;
    /**
     * Assign a user as team leader by email
     *
     * @param teamId - The team identifier
     * @param accountResult - The account result containing user email
     * @returns Promise with team and user data or error
     */
    assignUserAsTeamLeader(teamId: string, accountResult: AccountsResult): Promise<AssignUserAsTeamLeaderResult>;
    getTeamOfUser(): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | ({
        members: QResult<Team, {}>[];
    } & {
        id: string;
    })[]>;
    /** Every account's email, names and teams: backend use only. */
    getAllAccounts(): Promise<AccountsResult[]>;
    getTeamOf(person: Person): Promise<QResult<Team, {}>>;
    getCurrentTeamOf(player: UserData): Promise<any>;
    /**
     * Returns the first team where the current logged-in user is the team leader.
     * If the user is not logged in, it enforces authentication.
     * If the user leads no teams, returns null.
     *
     * @returns {Promise<TeamResult>} An object containing team identifier, name, and teamLeader, or null if none found.
     */
    getTeamLeader(): Promise<TeamResult>;
    isUserTeamLeaderOnCurrentTeam(): Promise<boolean>;
    getTeamMeeting(): Promise<{
        teamMeeting: never[];
        place: never[];
    }>;
    getTeamMembersByTeamId(teamIdentifier: string): Promise<QResult<Team, {
        members: QResult<Team, {} & {
            givenName: string;
        } & {
            id: string;
        } & {
            familyName: string;
        }>[];
    }>>;
    /**
     * Get team by identifier or id
     *
     * @param teamIdentifier
     * @returns
     */
    getTeamById(teamIdentifier: string): Promise<QResult<Team>>;
    static teamToGroupId(identifier: string): void;
    createTeam(eventId?: string): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        error: string;
        user?: undefined;
        team?: undefined;
    } | {
        user: any;
        team: {
            [x: string]: any;
        };
        error?: undefined;
    }>;
    /**
     * Get statistics about teams
     * This include Teams and EventTeams
     *
     * @returns
     */
    getTeamStatistics(): Promise<{
        numTeams: number;
        lastTeamCreated: number;
    }>;
    getAllTeamsIdentifiers(): Promise<({
        identifier: string;
    } & {
        id: string;
    })[]>;
    getAllTeams(): Promise<({
        identifier: string;
    } & {
        id: string;
    } & {
        name: string;
    })[]>;
    /**
     * Builds Team Progress for the requested or current team. Event action
     * metadata keeps zero-score actions visible and avoids client N+1 queries.
     */
    getTeamParticipation(team?: TeamWithEvents): Promise<Record<string, TeamParticipation>>;
    /**
     * Move a player from one team to another (the admin page): admins only. The move itself is
     * `movePlayerToTeam`.
     */
    moveTeamMembersToAnotherTeam(user: UserData, teamId: string, newTeamId: string): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        error: string;
        user?: undefined;
        team?: undefined;
    } | {
        user: {
            currentTeam: {
                id: string;
            };
        } & {
            id: string;
        } & {
            givenName: string;
        } & {
            familyName: string;
        } & {
            withoutAuthentication: boolean;
        } & {
            withoutAuthentication: boolean;
        };
        team: {
            id: string;
        };
        error?: undefined;
    }>;
    /**
     * move team members to another team
     * all ActionTotal, ActionPlan, ActionDebrief, ActionSubmission, and PeaceGameDebrief data will be moved to the new team
     * and last a new team will update the current team
     */
    movePlayerToTeam(user: UserData, teamId: string, newTeamId: string): Promise<{
        error: string;
        user?: undefined;
        team?: undefined;
    } | {
        user: {
            currentTeam: {
                id: string;
            };
        } & {
            id: string;
        } & {
            givenName: string;
        } & {
            familyName: string;
        } & {
            withoutAuthentication: boolean;
        } & {
            withoutAuthentication: boolean;
        };
        team: {
            id: string;
        };
        error?: undefined;
    }>;
    addUserToAction(): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        player: {
            id: string;
        };
    }>;
    /**
     * Remove a member from a team: the team's leader, the member themself, or an admin.
     *
     * @param user the member to remove
     * @param teamId the team's identifier or IRI
     */
    removeTeamMate(user: UserData, teamId: string | number): Promise<true | import("@_linked/auth/types/auth").EnforceSignedIn | {
        error: string;
    }>;
    /**
     * Take a player out of a team's members (account removal, the admin's user deletion, and
     * `removeTeamMate` once it has checked the caller).
     */
    removeTeamMember(user: UserData, teamId: string | number): Promise<true | {
        error: string;
    }>;
    /** True when the caller leads `team` or is an admin. */
    private leadsTeamOrIsAdmin;
    /**
     * Rename a team (the admin page): admins only.
     *
     * @returns the team with its new name, or `{error}`
     */
    renameTeam(teamId: string | number, name: string): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        error: string;
    } | {
        name: string;
        id: string;
        error?: undefined;
    }>;
    /**
     * Set the team the caller plays under, among the teams they are a member of. Only the current
     * team changes: memberships and totals stay where they are (`switchCurrentTeam` moves them).
     *
     * @param teamId the team's IRI or identifier
     */
    selectCurrentTeam(teamId: string): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        error: {
            code: string;
            message: string;
        };
        team?: undefined;
        updatedAuth?: undefined;
    } | {
        team: {
            members: any[];
            identifier: string;
            id: string;
            name: string;
            alternateName: string;
            attendsEvents: QResult<Team, {} & {
                identifier: string;
            } & {
                id: string;
            } & {
                name: string;
            } & {
                actions: QResult<Event, {}>[];
            } & {
                isEventMode: boolean;
            } & {
                isEventMode: boolean;
            }>[];
        };
        updatedAuth: any;
        error?: undefined;
    }>;
    /**
     * Switch user's current team
     * @param teamId - The ID of the team to switch to
     * @returns Updated user data with new current team
     */
    switchCurrentTeam(teamId: string): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        error: {
            code: string;
            message: string;
            details: string;
        };
        user?: undefined;
        team?: undefined;
        updatedAuth?: undefined;
    } | {
        user: any;
        team: {
            members: any[];
            identifier: string;
            id: string;
            name: string;
            alternateName: string;
            attendsEvents: QResult<Team, {} & {
                identifier: string;
            } & {
                id: string;
            } & {
                name: string;
            } & {
                actions: QResult<Event, {}>[];
            } & {
                isEventMode: boolean;
            } & {
                isEventMode: boolean;
            }>[];
        };
        updatedAuth: any;
        error?: undefined;
    }>;
}
export {};
