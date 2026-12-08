import { AuthenticationResponse, UserAccountData, UserData } from '@_linked/auth/types/auth';
import { Organization } from '@_linked/schema/shapes/Organization';
import { Person } from '@_linked/schema/shapes/Person';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { Meeting } from './Meeting.js';
import { Event, type EventResult } from './Event.js';
export type TeamResult = QResult<Team, {
    identifier?: string;
    name?: string;
    members?: UserData[];
    teamLeader?: UserData;
    attendsEvents?: EventResult[];
}>;
/**
 * Team type with required attendsEvents for checking event mode.
 * Based on TeamResult but requires attendsEvents to be selected.
 */
export type TeamWithEvents = Omit<TeamResult, 'attendsEvents'> & {
    attendsEvents?: EventResult[];
};
/**
 * Minimum query result required by the event-mode helpers.
 *
 * Callers do not need to select a complete EventResult: mode detection only
 * reads the team identity plus the first event's explicit mode and action IDs.
 */
export type TeamEventModeContext = {
    id: string;
    attendsEvents?: Array<{
        actions?: Array<{
            id: string;
        }>;
        isEventMode?: boolean;
    }>;
};
/**
 * Serializable participation data returned by `getTeamParticipation`.
 * Embedded action metadata prevents a separate client query for every card.
 */
export type TeamParticipation = {
    percentage: number;
    action: {
        id: string;
        name?: string;
        identifier?: string;
        category?: string;
        image?: {
            id?: string;
            contentUrl?: string;
        } | null;
    };
};
export declare class Team extends Organization {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get meetings(): ShapeSet<Meeting>;
    get teamLeaderMessage(): string;
    /**
     * NOTE: overwriting identifier from Thing to imply that it's a required property for a Team
     */
    get identifier(): string;
    /**
     * NOTE: overwriting from schema Thing to imply that it's a required property for a Team
     */
    get name(): string;
    get teamLeader(): Person;
    get nextMeetingDate(): Date;
    get faxNumber(): any;
    get email(): any;
    get legalName(): any;
    get address(): any;
    get telephone(): any;
    get founder(): any;
    get attendsEvents(): ShapeSet<Event>;
    static addUserToTeam(options: {
        teamId: number | string;
        userAccount: UserAccountData;
        removeFromOtherTeams?: boolean;
        setCurrentTeam?: boolean;
        profileSetupCompleted?: boolean;
        isEventTeam?: boolean;
    }): Promise<{
        team: Team;
        error?: {
            code: string;
            message: string;
            details: string;
            error: boolean;
        };
    }>;
    static isTrialTeam(team: {
        id: string;
    } | null | undefined): boolean;
    static getAllAccounts(): Promise<AccountsResult[]>;
    static getTeamMeeting(): Promise<any>;
    static getAllUserInTheTeam(): Promise<any>;
    static getAllTeamsIdentifiers(): Promise<any>;
    static getAllTeams(): Promise<any>;
    /**
     * Get teams of a user, with optional filtering by team type and inclusion of members.
     *
     * @param user
     * @param teamFilter
     * @param withMembers
     * @returns Team or EventTeam
     */
    static getUserTeams({ user, teamFilter, withMembers, }: {
        user?: UserData;
        teamFilter?: 'all' | 'regular' | 'event';
        withMembers?: boolean;
    }): Promise<any>;
    static getTeamOfUser(): Promise<any>;
    static getTeamById(teamId: number | string): Promise<any>;
    static getTeamMembersByTeamId(teamIdentifier: string | number): Promise<any>;
    static getTeamOf(person: Person): Promise<any>;
    static getCurrentTeamOf(player: UserData): Promise<any>;
    static createTeam(eventId?: string): Promise<any>;
    static getTeamLeader(): Promise<any>;
    static assignUserAsTeamLeader(teamId: number, user: AccountsResult): Promise<any>;
    static isUserTeamLeaderOnCurrentTeam(): Promise<any>;
    static addTeamMate(firstName: string, lastName: string, teamID?: number | string): Promise<any>;
    /**
     * Returns participation keyed by action IRI. Positive totals count once per
     * member; omitting `team` uses the authenticated user's current team.
     */
    static getTeamParticipation(team?: QResult<Team>): Promise<Record<string, TeamParticipation>>;
    static getTeamStatistics(): Promise<any>;
    static moveTeamMembersToAnotherTeam(user: UserData, teamId: number | string, newTeamId: number): Promise<any>;
    static addUserToAction(userAccount: UserAccountData): Promise<any>;
    /** Remove a member: the team's leader, the member themself, or an admin. */
    static removeTeamMate(user: UserData, teamId: number | string): Promise<any>;
    /** Backend only: take a player out of a team's members without a caller check. */
    static removeTeamMember(user: UserData, teamId: number | string): Promise<any>;
    /** Set the caller's current team to one of their teams; memberships and totals stay. */
    static selectCurrentTeam(teamId: string): Promise<{
        team?: QResult<Team>;
        updatedAuth?: AuthenticationResponse;
        error?: {
            code: string;
            message: string;
        } | string;
    }>;
    /** Admins only: give a team a display name. */
    static renameTeam(teamId: number | string, name: string): Promise<any>;
    static switchCurrentTeam(teamId: string): Promise<any>;
    /**
     * Check if a team is using event-type actions (actionE2, actionPW1, actionEC2, etc.).
     * Checks the first action from the first event to determine if team is using event actions.
     * Note: callers must select attendsEvents with actions in their query.
     *
     * @param team - Team with attendsEvents and actions selected
     * @returns true when the team's first event uses event-type actions (not regular actions)
     */
    static isEventAction(team: TeamEventModeContext | null | undefined): boolean;
    /**
     * Get isEventMode from the team's first event.
     * Uses explicit event.isEventMode when set; falls back to action-based check for backward compat.
     * Excludes trial teams.
     * @param team - Team with attendsEvents (include isEventMode for explicit, or actions for fallback)
     * @returns true = event mode; false = regular mode
     */
    static getIsEventMode(team: TeamEventModeContext | null | undefined): boolean;
}
export type AccountsResult = {
    email: string;
    firstName: string;
    lastName: string;
    teamIdentifier: string;
    userAccount: UserAccountData;
};
