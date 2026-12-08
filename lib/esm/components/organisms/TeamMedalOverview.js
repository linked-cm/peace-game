import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { PlayerMedalsCard } from '../molecules/PlayerMedalsCard.js';
import { Dialog } from '@_linked/primitives/components/Dialog';
import { PlayerScoreOverview } from './PlayerScoreOverview.js';
import style from './TeamMedalOverview.module.css';
import { useTranslate } from '@tolgee/react';
import { ActionTotal } from '../../shapes/ActionTotal.js';
export const TeamMedalOverview = ({ members, currentTeam, }) => {
    let { t } = useTranslate();
    const prefix = 'medalOverview';
    const [selectedMember, setSelectedMember] = useState(null);
    const [medalTotalsMap, setMedalTotalsMap] = useState({});
    const [actionTotalsData, setActionTotalsData] = useState({});
    const [loading, setLoading] = useState(true);
    const selectMember = (member) => {
        setSelectedMember(member);
    };
    // fetch all medal data for all team members
    useEffect(() => {
        if (!members || members.length === 0 || !currentTeam) {
            setLoading(false);
            return;
        }
        // convert members to UserData format if needed
        const users = members.map((member) => ({
            id: member.id || member.uri || member,
        }));
        ActionTotal.getAllOfByUsers(users, currentTeam)
            .then((actionTotalsObj) => {
            const newMedalTotalsObj = {};
            // Store the raw topic scores data for PlayerScoreOverview
            setActionTotalsData(actionTotalsObj);
            users.forEach((user) => {
                const userActionTotals = actionTotalsObj[user.id] || [];
                // process all users, including those with no topic scores
                let numMedals = { 0: 0, 1: 0, 2: 0, 3: 0 };
                userActionTotals.forEach((actionTotal) => {
                    numMedals[actionTotal.medal] += 1;
                });
                // add medal totals (even if all zeros for inactive members)
                newMedalTotalsObj[user.id] = numMedals;
            });
            setMedalTotalsMap(newMedalTotalsObj);
        })
            .catch((error) => {
            console.error('Error fetching medal data:', error);
        })
            .finally(() => {
            setLoading(false);
        });
    }, [members, currentTeam]);
    return (_jsxs("div", { className: style.TeamMedalOverview, children: [_jsx("div", { className: style.Header, children: _jsx("h2", { className: style.Title, children: t(prefix + '.teammates', 'Teammates') }) }), _jsxs("div", { className: style.Content, children: [members.length > 0 &&
                        members.map((teamMember) => {
                            // ensure every member gets medal totals (fallback to zeros for inactive members)
                            const medalTotals = medalTotalsMap[teamMember.id] || {
                                0: 0,
                                1: 0,
                                2: 0,
                                3: 0,
                            };
                            return (_jsx(PlayerMedalsCard, { of: teamMember, onClick: () => selectMember(teamMember), className: style.PlayerMedalsCard, currentTeam: currentTeam, medalTotals: medalTotals, loading: loading }, teamMember.id));
                        }), _jsx(Dialog.Root, { open: !!selectedMember, onOpenChange: (open) => {
                            if (!open)
                                setSelectedMember(null);
                        }, children: _jsxs(Dialog.Content, { "aria-describedby": undefined, hideCloseIcon: true, className: style.scoreDialog, children: [_jsx(Dialog.Title, { className: style.srOnly, children: t(prefix + '.teammates', 'Teammates') }), selectedMember && (_jsx(PlayerScoreOverview, { of: selectedMember, currentTeam: currentTeam, actionTotals: actionTotalsData[selectedMember.id] || [] }))] }) })] })] }));
};
//# sourceMappingURL=TeamMedalOverview.js.map