import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { Player } from './Player.js';
import { Auth } from '@_linked/auth/utils/auth';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { selectUniqueSubPlayerAccounts, sortSubPlayers, } from '../utils/subPlayers.js';
export class PlayerProvider extends ShapeProvider {
    constructor() {
        super(...arguments);
        this.shape = Player;
    }
    async loadById(id) {
        let resource = await Player.select((p) => [p.identifier])
            .where((p) => p.identifier.equals(id))
            .one();
        return resource;
    }
    /**
     * Get all sub-players or members for the current team user
     * @returns An array of UserAccountData for each sub-player
     */
    async getSubPlayers() {
        var _a;
        const auth = this.request.linkedAuth;
        if (!auth) {
            return Auth.enforceSignedIn();
        }
        const user = auth.user;
        const existingPlayer = await Player.select((p) => {
            return [
                p.currentTeam.select((t) => {
                    return [
                        t.teamLeader,
                        t.members.select((m) => {
                            return [m.givenName, m.familyName];
                        }),
                    ];
                }),
            ];
        })
            .where((p) => {
            return p.currentTeam.teamLeader.equals(user);
        })
            .one();
        if (!existingPlayer) {
            return [];
        }
        const currentTeam = existingPlayer === null || existingPlayer === void 0 ? void 0 : existingPlayer.currentTeam;
        // Linked cardinality can return a single member as an object.
        const members = Array.isArray(currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.members)
            ? currentTeam.members
            : (currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.members)
                ? [currentTeam.members]
                : [];
        if (members.length === 0) {
            return [];
        }
        // Fetch every member account in one query instead of issuing one query per
        // member. Members without an account are naturally absent from the result.
        const accountResults = await UserAccount.select((account) => [
            account.accountOf.select((person) => [
                person.givenName,
                person.familyName,
            ]),
        ]).where((account) => account.accountOf.oneOf(members));
        const membersWithAccounts = Array.isArray(accountResults)
            ? accountResults
            : accountResults
                ? [accountResults]
                : [];
        // RDF membership has no stable order. Keep the leader first to match the
        // Team page, then return the other selectable accounts alphabetically.
        return sortSubPlayers(selectUniqueSubPlayerAccounts(membersWithAccounts, (_a = auth.userAccount) === null || _a === void 0 ? void 0 : _a.id), user.id);
    }
}
//# sourceMappingURL=PlayerProvider.js.map