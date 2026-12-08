import { Person } from '@linked.cm/profile/shapes/Person';
import { Team } from './Team.js';
export declare class Player extends Person {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get currentTeam(): Team;
    get withoutAuthentication(): boolean;
    /**
     * Peace Flame (plan 003): denormalized flag indicating this Player has submitted
     * at least one ActionSubmission. Set true on the first submission; never unset.
     * Powers `ActionTotalProvider.getTotalPlayers()` — specifically for the case of
     * GUEST Players (withoutAuthentication = true) created by anonymous Peace Torch
     * visitors. Registered Players are counted regardless of this flag, so it really
     * only matters for the guest path. Lighting the Peace Torch alone does NOT flip
     * this flag; only ActionSubmissions do (e.g. a Befriend report from the torch UI).
     */
    get hasTakenAction(): boolean;
    get attendance(): string;
    static getSubPlayers(): Promise<any>;
    get name(): any;
    get gender(): any;
    get birthPlace(): any;
    get knows(): any;
    get jobTitle(): any;
    get honorificPrefix(): any;
    get alternateName(): any;
    get disambiguatingDescription(): any;
    get url(): any;
    get additionalType(): any;
    get skills(): any;
    get hasOccupation(): any;
    get homeLocation(): any;
    get areaServed(): any;
    get description(): any;
    get profilePicture2(): any;
    get profilePicture3(): any;
    get profilePicture4(): any;
    get profilePicture5(): any;
    get profilePicture6(): any;
    get smokingHabit(): any;
    get drinkFrequency(): any;
    get fourTwentyFriendly(): any;
    get workoutFrequency(): any;
    get passions(): any;
    get beliefs(): any;
    get systemIdeologies(): any;
    get coreValues(): any;
    get spiritualPractices(): any;
    get sacredTexts(): any;
    get mayanAstrology(): any;
    get chineseZodiac(): any;
    get myersBriggsPersonalityType(): any;
    get loveLanguage1(): any;
    get loveLanguage2(): any;
    get loveLanguage3(): any;
    get loveLanguage4(): any;
    get loveLanguage5(): any;
    get spiritualJourney(): any;
    get image(): any;
}
