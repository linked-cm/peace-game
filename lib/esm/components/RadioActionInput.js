import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useTranslate } from '@tolgee/react';
import { useAuth } from '@_linked/auth/hooks/useAuth';
import { Button } from '@_linked/primitives/components/Button';
import { Dialog } from '@_linked/primitives/components/Dialog';
import { RadioGroup } from '@_linked/primitives/components/RadioGroup';
import { Spinner } from '@_linked/primitives/components/Spinner';
import { asset } from '@_linked/core/utils/LinkedFileStorage';
import { useCallback, useEffect, useState } from 'react';
import { Team } from '../shapes/Team.js';
import { withRetry } from '../utils/helper.js';
import { BonusActionInput } from './BonusActionInput.js';
import { FinishedGameConfetti } from './FinishedGameConfetti.js';
import style from './RadioActionInput.module.css';
import { SubmitAsSubPlayer } from './SubmitAsSubPlayer.js';
import { ActionTotal } from '../shapes/ActionTotal.js';
import { ActionSubmission } from '../shapes/ActionSubmission.js';
const loadedactionTotal = new Map();
export const RadioActionInput = ({ action, actionOptions, onScoreUpdated, teamChange, currentTeam, isTeamLeader: propIsTeamLeader, }) => {
    const auth = useAuth();
    const user = auth.user;
    const account = auth.userAccount;
    const { t } = useTranslate();
    const isEventMode = Team.getIsEventMode(currentTeam);
    const [bonusQuantity, setBonusQuantity] = useState();
    const [selectedTemplateURI, setSelectedTemplateURI] = useState(null);
    const [previousTemplateURI, setPreviousTemplateURI] = useState(null);
    const [finishedGameModal, setFinishedGameModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [selectedSubPlayer, setSelectedSubPlayer] = useState(account);
    const [submittedPointsMessage, setSubmittedPointsMessage] = useState('');
    const [submitCounter, setSubmitCounter] = useState(0);
    const [selectedBonusAction, setSelectedBonusAction] = useState(null);
    const [previousBonusActions, setPreviousBonusActions] = useState([]);
    // Use prop from parent (ShareActionDetails) to avoid duplicate API calls
    // Default to false if not provided
    const isTeamLeader = propIsTeamLeader !== null && propIsTeamLeader !== void 0 ? propIsTeamLeader : false;
    useEffect(() => {
        setSelectedSubPlayer(account);
    }, [account.id, teamChange === null || teamChange === void 0 ? void 0 : teamChange.id]);
    useEffect(() => {
        const getActionTotal = async () => {
            var _a;
            // Get event from currentTeam if in event mode
            const event = (_a = currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.attendsEvents) === null || _a === void 0 ? void 0 : _a[0];
            // Include event ID in cache key to prevent collisions when same user+team+action has different events
            const key = `${selectedSubPlayer.id}-${teamChange.id}-${action.identifier}${(event === null || event === void 0 ? void 0 : event.id) ? `-${event.id}` : ''}`;
            if (!loadedactionTotal.has(key)) {
                loadedactionTotal.set(key, ActionTotal.getOrCreateFor(action, selectedSubPlayer, currentTeam, event ? { id: event.id } : undefined));
            }
            const actionTotal = await loadedactionTotal.get(key);
            if (onScoreUpdated) {
                onScoreUpdated(actionTotal);
            }
        };
        getActionTotal();
    }, [selectedSubPlayer, teamChange]);
    // TODO: should we refactor this after use query?
    useEffect(() => {
        // to fetch game options by topic and sub player
        // and convert `UserAccountData` to `UserData` format
        const subPlayer = {
            id: selectedSubPlayer.accountOf.id,
        };
        ActionSubmission.getActionSubmissionByAction(action, subPlayer).then((response) => {
            var _a, _b;
            //collect all the custom bonus actions previousy submitted,
            //collect them by node to avoid dupplicates
            setPreviousBonusActions(response === null || response === void 0 ? void 0 : response.customActionTemplates);
            // Set the previously selected radio option (non-bonus) so it shows as checked
            const nonBonusSubmission = (_a = response === null || response === void 0 ? void 0 : response.actionSubmissions) === null || _a === void 0 ? void 0 : _a.find((as) => as.option && !as.option.isBonus);
            if ((_b = nonBonusSubmission === null || nonBonusSubmission === void 0 ? void 0 : nonBonusSubmission.option) === null || _b === void 0 ? void 0 : _b.id) {
                // keep a choice the player already made while this answer was on its way
                setSelectedTemplateURI((chosen) => chosen !== null && chosen !== void 0 ? chosen : nonBonusSubmission.option.id);
                setPreviousTemplateURI(nonBonusSubmission.option.id);
            }
        });
    }, [selectedSubPlayer, teamChange, submitCounter]);
    const onBonusTemplateSelected = (template) => {
        setSelectedBonusAction(template);
    };
    const submitAction = useCallback(async () => {
        var _a, _b, _c;
        setLoading(true);
        let actionQuantityMap = new Map();
        let template;
        let previousTemplate = previousTemplateURI
            ? actionOptions.find((t) => t.id === previousTemplateURI)
            : null;
        if (!selectedTemplateURI && !selectedBonusAction) {
            setLoading(false);
            return;
        }
        if (selectedTemplateURI) {
            template = actionOptions.find((t) => t.id === selectedTemplateURI);
            actionQuantityMap.set(template, 1);
        }
        if (selectedBonusAction && bonusQuantity) {
            //make sure the bonus quantity is not greater than 10 each submit
            let updatedBonusQuantity = +bonusQuantity > 0 && +bonusQuantity > 10 ? 10 : +bonusQuantity;
            // For custom templates, use selectedBonusAction directly
            // For regular templates, try to find in actionOptions first
            let bonusTemplate = actionOptions.find((t) => t.id === selectedBonusAction.id);
            // If not found (custom template), use selectedBonusAction directly
            if (!bonusTemplate) {
                bonusTemplate = selectedBonusAction;
            }
            actionQuantityMap.set(bonusTemplate, updatedBonusQuantity);
        }
        try {
            const result = await withRetry(() => ActionSubmission.submit(action, actionQuantityMap, true, selectedSubPlayer));
            if (onScoreUpdated && result && 'actionTotal' in result) {
                const successResult = result;
                // update the cache with the new action total
                const event = (_a = currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.attendsEvents) === null || _a === void 0 ? void 0 : _a[0];
                const key = `${selectedSubPlayer.id}-${teamChange.id}-${action.identifier}${(event === null || event === void 0 ? void 0 : event.id) ? `-${event.id}` : ''}`;
                loadedactionTotal.set(key, Promise.resolve(result.actionTotal));
                onScoreUpdated(result.actionTotal);
                setSubmitCounter(submitCounter + 1);
                if (successResult.justFinishedGame) {
                    setFinishedGameModal(successResult.justFinishedGame);
                }
                else {
                    let pointsEarnedForRadio;
                    if (selectedTemplateURI &&
                        selectedTemplateURI !== previousTemplateURI) {
                        pointsEarnedForRadio =
                            template.points - ((previousTemplate === null || previousTemplate === void 0 ? void 0 : previousTemplate.points) || 0);
                    }
                    else {
                        pointsEarnedForRadio = 0;
                    }
                    // limit bonus quantity to be <= 10 for modal's text
                    let restrictedBonusQuantity = +bonusQuantity > 0 && bonusQuantity > 10 ? 10 : bonusQuantity;
                    // Calculate bonus points safely
                    let bonusPoints = 0;
                    if (selectedBonusAction && restrictedBonusQuantity) {
                        // For custom templates, use selectedBonusAction directly
                        // For regular templates, try to find in actionOptions first
                        let bonusTemplate = actionOptions.find((t) => t.id === selectedBonusAction.id);
                        // If not found (custom template), use selectedBonusAction directly
                        if (!bonusTemplate) {
                            bonusTemplate = selectedBonusAction;
                        }
                        // Ensure points is a valid number, default to 1 if undefined
                        const validPoints = typeof bonusTemplate.points === 'number' &&
                            !isNaN(bonusTemplate.points)
                            ? bonusTemplate.points
                            : 1;
                        bonusPoints = validPoints * restrictedBonusQuantity;
                    }
                    let totalNewPoints = pointsEarnedForRadio + bonusPoints;
                    const num = Math.abs(totalNewPoints);
                    const youHave = t('word.youHave', 'You have');
                    const removed = t('word.removed', 'removed');
                    const earned = t('word.earned', 'earned');
                    const actionLabel = num === 1
                        ? t('word.action', 'Action')
                        : t('word.actions', 'Actions');
                    const forText = t('word.for', 'for');
                    setSubmittedPointsMessage(`${youHave} ${totalNewPoints < 0 ? removed : earned} ${num} ${actionLabel} ${successResult.user.id === user.id
                        ? ''
                        : `${forText} ${(_b = successResult.user) === null || _b === void 0 ? void 0 : _b.givenName} ${(_c = successResult.user) === null || _c === void 0 ? void 0 : _c.familyName}`}`);
                    setTimeout(() => {
                        setSubmittedPointsMessage('');
                    }, 4000);
                }
            }
        }
        catch (error) {
            console.error('Error submitting action:', error);
            alert(t('radioActionInput.submitErrorMessage', 'With so many Peace Actions being submitted I got a little flustered. Bear with us and kindly resubmit your action(s) again in a few moments.'));
        }
        finally {
            setLoading(false);
            setBonusQuantity(0);
            setPreviousTemplateURI(selectedTemplateURI);
            setSelectedBonusAction(null);
        }
    }, [
        selectedBonusAction,
        previousTemplateURI,
        bonusQuantity,
        selectedTemplateURI,
    ]);
    const subPlayerHandler = (playerData) => {
        setSelectedSubPlayer(playerData);
    };
    const renderForms = () => {
        const options = actionOptions.filter((option) => !option.isBonus);
        return (_jsx(RadioGroup.Root, { className: style.options, value: selectedTemplateURI !== null && selectedTemplateURI !== void 0 ? selectedTemplateURI : '', onValueChange: setSelectedTemplateURI, "aria-label": t('radioActionInput.selectTemplate', 'Select'), children: options.map((actionOption) => (_jsxs("label", { className: style.label, children: [_jsx(RadioGroup.Item, { className: style.radio, value: actionOption.id, "aria-label": t(actionOption.identifier + '.name', actionOption.name) }), _jsx("span", { children: t(actionOption.identifier + '.name', actionOption.name) })] }, actionOption.id))) }));
    };
    return (_jsxs("div", { className: style.wrapper, "aria-label": t('radioActionInput.wrapper', 'Radio Action Input'), children: [isTeamLeader && (_jsx(SubmitAsSubPlayer, { onSubPlayerSelected: subPlayerHandler, selectedSubPlayer: selectedSubPlayer, teamId: teamChange === null || teamChange === void 0 ? void 0 : teamChange.id, "aria-label": t('radioActionInput.submitAsSubPlayer', 'Submit as sub player') })), renderForms(), !isEventMode && (_jsx(BonusActionInput, { actionOptions: actionOptions, onSelected: onBonusTemplateSelected, selected: selectedBonusAction, previousBonusActions: previousBonusActions, quantity: bonusQuantity, onQuantityChanged: (quantity) => {
                    setBonusQuantity(parseInt(quantity.toString()));
                }, "aria-label": t('radioActionInput.bonusActionInput', 'Bonus action input') }, submitCounter)), _jsx(Dialog.Root, { open: finishedGameModal, onOpenChange: (open) => {
                    if (!open)
                        setFinishedGameModal(false);
                }, children: _jsxs(Dialog.Content, { className: style.modalForm, children: [_jsxs("video", { autoPlay: true, loop: true, muted: true, playsInline: true, children: [_jsx("source", { src: asset('/images/Fire_Orange.mp4'), type: "video/mp4" }), _jsx("source", { src: asset('/images/Fire_Orange.webm'), type: "video/webm" })] }), _jsx(Dialog.Title, { children: t('radioActionInput.congratulations', 'Congratulations!') }), _jsx(Dialog.Description, { children: t('radioActionInput.completedGame', 'You have completed this game successfully!') })] }) }), finishedGameModal ? _jsx(FinishedGameConfetti, {}) : null, _jsx(Dialog.Root, { open: !!submittedPointsMessage, onOpenChange: (open) => {
                    if (!open)
                        setSubmittedPointsMessage('');
                }, children: _jsxs(Dialog.Content, { className: style.modalForm, hideCloseIcon: true, children: [_jsxs("video", { autoPlay: true, loop: true, muted: true, playsInline: true, children: [_jsx("source", { src: asset('/images/double-check.mp4'), type: "video/mp4" }), _jsx("source", { src: asset('/images/double-check.webm'), type: "video/webm" })] }), _jsx(Dialog.Title, { children: t('radioActionInput.scoreSubmitted', 'Actions submitted successfully!') }), _jsx(Dialog.Description, { children: submittedPointsMessage })] }) }), _jsx("div", { className: style.submitRow, children: _jsxs(Button, { type: "button", variant: "outline", color: "primary", size: "small", onClick: submitAction, disabled: loading, "aria-label": t('word.submitButton', 'Submit'), children: [loading ? (_jsx(Spinner, { className: style.buttonSpinner, label: t('word.submitting', 'Submitting...') })) : null, _jsx("span", { children: t('word.submit', 'Submit') })] }) })] }));
};
//# sourceMappingURL=RadioActionInput.js.map