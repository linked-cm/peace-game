import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import TeamBadge from '../atoms/TeamBadge.js';
import { useEffect, useState } from 'react';
import { linkedComponent } from '../../package.js';
import { Person } from '@linked.cm/profile/shapes/Person';
import style from './PlayerMedalsCard.module.css';
import { Avatar } from '@linked.cm/profile/components/Avatar';
import { ActionTotal } from '../../shapes/ActionTotal.js';
import { BRONZE_MEDAL_NUMBER, GOLD_MEDAL_NUMBER, SILVER_MEDAL_NUMBER, } from '../../utils/medal.js';
import { cl } from '@_linked/react/utils/ClassNames';
import { asset } from '@_linked/core/utils/LinkedFileStorage';
const query = Person.select((p) => ({
    givenName: p.givenName,
    familyName: p.familyName,
}));
export const PlayerMedalsCard = linkedComponent(query, ({ onClick, className, id, givenName, familyName, currentTeam, medalTotals, loading, }) => {
    const user = { id };
    let [internalMedalTotals, setInternalMedalTotals] = useState({});
    // use provided medalTotals if available, otherwise fetch individually (fallback)
    useEffect(() => {
        if (medalTotals) {
            // use pre-calculated medal totals from parent
            setInternalMedalTotals(medalTotals);
        }
        else if (!loading && currentTeam) {
            // fallback: fetch individually if not provided by parent
            ActionTotal.getAllOfByUser(user, currentTeam).then((actionTotals) => {
                let numMedals = { 0: 0, 1: 0, 2: 0, 3: 0 };
                if (actionTotals && actionTotals.length > 0) {
                    actionTotals.forEach((actionTotal) => {
                        numMedals[actionTotal.medal] += 1;
                    });
                }
                // always set medal totals (even if all zeros for inactive members)
                setInternalMedalTotals(numMedals);
            });
        }
        else if (!medalTotals && !currentTeam) {
            // no data available, show zeros
            setInternalMedalTotals({ 0: 0, 1: 0, 2: 0, 3: 0 });
        }
    }, [medalTotals, loading, currentTeam]);
    // always provide fallback to zeros if no medal data exists
    const displayMedalTotals = medalTotals ||
        internalMedalTotals || { 0: 0, 1: 0, 2: 0, 3: 0 };
    return (_jsxs("div", { className: cl(style.PlayerMedalsCard, className), onClick: onClick, children: [_jsxs("div", { className: style.CardHeader, children: [_jsx(Avatar, { of: user, size: "small", className: style.avatarPersonal, fallback: _jsx("span", { children: "\u00A0" }) }), _jsx("h4", { children: (givenName ? givenName + ' ' : '') + ' ' + (familyName || '') })] }), _jsxs("div", { className: style.CardContent, children: [_jsx(TeamBadge, { medalImage: asset('/images/medals/generic-bronze.webp'), medalNumber: displayMedalTotals[BRONZE_MEDAL_NUMBER] || 0, medalDescription: "Bronze" }), _jsx(TeamBadge, { medalImage: asset('/images/medals/generic-silver.webp'), medalNumber: displayMedalTotals[SILVER_MEDAL_NUMBER] || 0, medalDescription: "Silver" }), _jsx(TeamBadge, { medalImage: asset('/images/medals/generic-gold.webp'), medalNumber: displayMedalTotals[GOLD_MEDAL_NUMBER] || 0, medalDescription: "Gold" })] })] }));
});
//# sourceMappingURL=PlayerMedalsCard.js.map