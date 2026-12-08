import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import style from './PlayerScoreOverview.module.css';
import { PlayerScore } from '../molecules/PlayerScoreCard.js';
import { linkedComponent } from '../../package.js';
import { Person } from '@_linked/schema/shapes/Person';
import { Avatar } from '@linked.cm/profile/components/Avatar';
import { useTranslate } from '@tolgee/react';
const query = Person.select((p) => ({
    givenName: p.givenName,
    familyName: p.familyName,
    // preload: p.preloadFor(Avatar),
}));
export const PlayerScoreOverview = linkedComponent(query, ({ source, givenName, familyName, currentTeam, actionTotals }) => {
    const userForAvatar = source;
    const { t } = useTranslate();
    const prefix = 'playerScoreOverview';
    return (_jsxs("div", { className: style.container, children: [_jsxs("div", { className: style.title, children: [_jsx(Avatar, { of: userForAvatar, size: "small", className: style.avatarPersonal, fallback: _jsx("span", { children: "\u00A0" }) }), _jsx("div", { className: style.header, children: (givenName ? givenName + ' ' : '') + (familyName || '') })] }), _jsx("div", { className: style.content, children: _jsx("div", { className: style.container2, children: actionTotals && actionTotals.length > 0 ? (actionTotals
                        .sort((a1, a2) => {
                        var _a, _b;
                        // sort by action id
                        const action1 = ((_a = a1.action) === null || _a === void 0 ? void 0 : _a.id) || '';
                        const action2 = ((_b = a2.action) === null || _b === void 0 ? void 0 : _b.id) || '';
                        return action1.localeCompare(action2);
                    })
                        .map((actionTotal) => {
                        var _a, _b;
                        return (_jsx(PlayerScore, { identifier: (_a = actionTotal.action) === null || _a === void 0 ? void 0 : _a.identifier, actionName: (_b = actionTotal.action) === null || _b === void 0 ? void 0 : _b.name, medal: actionTotal.medal, points: actionTotal.score }, actionTotal.id));
                    })) : (_jsx("div", { className: style.noScores, children: _jsx("p", { children: t(prefix + '.noScores', 'No action taken yet. Start participating to see the progress!') }) })) }) })] }));
});
//# sourceMappingURL=PlayerScoreOverview.js.map