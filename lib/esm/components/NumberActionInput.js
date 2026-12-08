import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useTranslate } from '@tolgee/react';
import { useAuth } from '@_linked/auth/hooks/useAuth';
import { Button } from '@_linked/primitives/components/Button';
import { Dialog } from '@_linked/primitives/components/Dialog';
import { Spinner } from '@_linked/primitives/components/Spinner';
import { asset } from '@_linked/core/utils/LinkedFileStorage';
import React, { useEffect, useState } from 'react';
import { Team } from '../shapes/Team.js';
import { withRetry } from '../utils/helper.js';
import { BonusActionInput } from './BonusActionInput.js';
import { FinishedGameConfetti } from './FinishedGameConfetti.js';
import style from './NumberActionInput.module.css';
import { SubmitAsSubPlayer } from './SubmitAsSubPlayer.js';
import { ActionTotal } from '../shapes/ActionTotal.js';
import { ActionSubmission, } from '../shapes/ActionSubmission.js';
const loadedactionTotal = new Map();
const MAX_ACTION_QUANTITY = 10;
export const NumberActionInput = ({ action, actionOptions, onScoreUpdated, teamChange, withImageUpload, currentTeam, isTeamLeader: propIsTeamLeader, }) => {
    const auth = useAuth();
    const account = auth.userAccount;
    const user = auth.user;
    const isEventMode = Team.getIsEventMode(currentTeam);
    const [medalScore, setMedalScore] = useState(null);
    const [scorePreview, setScorePreview] = useState();
    const [bonusQuantity, setBonusQuantity] = useState();
    const [formData, setFormData] = useState([]);
    const [finishedGameModal, setFinishedGameModal] = useState(false);
    const [submittedPointsMessage, setSubmittedPointsMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedSubPlayer, setSelectedSubPlayer] = useState(account);
    const [previousBonusActions, setPreviousBonusActions] = useState([]);
    const [selectedBonusAction, setSelectedBonusAction] = useState(null);
    const [submitCounter, setSubmitCounter] = useState(0);
    const [actionTotal, setActionTotal] = useState(null);
    const [quantityLimitWarnings, setQuantityLimitWarnings] = useState({});
    // Use prop from parent (ShareActionDetails) to avoid duplicate API calls
    // Default to false if not provided
    const isTeamLeader = propIsTeamLeader !== null && propIsTeamLeader !== void 0 ? propIsTeamLeader : false;
    useEffect(() => {
        setSelectedSubPlayer(account);
    }, [account.id, teamChange === null || teamChange === void 0 ? void 0 : teamChange.id]);
    useEffect(() => {
        // Wait for team to be available (e.g. after Query resolves) so we don't throw or create with undefined team
        if (!(teamChange === null || teamChange === void 0 ? void 0 : teamChange.id) || !currentTeam) {
            return;
        }
        const getActionTotal = async () => {
            var _a;
            // Get event from currentTeam if in event mode
            const event = (_a = currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.attendsEvents) === null || _a === void 0 ? void 0 : _a[0];
            // Include event ID in cache key to prevent collisions when same user+team+action has different events
            const key = `${selectedSubPlayer.id}-${teamChange.id}-${action.identifier}${(event === null || event === void 0 ? void 0 : event.id) ? `-${event.id}` : ''}`;
            if (!loadedactionTotal.has(key)) {
                loadedactionTotal.set(key, ActionTotal.getOrCreateFor({ id: action.id }, selectedSubPlayer, currentTeam, event ? { id: event.id } : undefined));
            }
            const actionTotal = await loadedactionTotal.get(key);
            if (onScoreUpdated) {
                onScoreUpdated(actionTotal);
            }
            if (actionTotal) {
                setMedalScore(actionTotal.score);
                setActionTotal(actionTotal);
            }
        };
        getActionTotal();
    }, [
        selectedSubPlayer,
        teamChange,
        currentTeam,
        action.id,
        action.identifier,
    ]);
    useEffect(() => {
        // and convert `UserAccountData` to `UserData` format
        const subPlayer = {
            id: selectedSubPlayer.accountOf.id,
        };
        ActionSubmission.getActionSubmissionByAction(action, subPlayer).then((response) => {
            //collect all the custom bonus actions previousy submitted
            setPreviousBonusActions(response === null || response === void 0 ? void 0 : response.customActionTemplates);
            // NumberActionInput: keep form empty - existing score shows via medalScore from ActionTotal.
            // Only RadioActionInput pre-populates the selected option. This avoids mismatch when
            // ActionTotal has score but getActionSubmissionByAction returns empty/different data.
            const nonBonusOptions = actionOptions.filter((t) => !t.isBonus);
            const initialFormData = nonBonusOptions.map((actionOption) => ({
                templateUri: actionOption.id,
                value: '',
                point: actionOption.points,
            }));
            // The inputs are usable before this answer arrives on a slow connection: keep what the
            // player has already typed instead of resetting the form under them.
            setFormData((typed) => typed.some((data) => data === null || data === void 0 ? void 0 : data.value) ? typed : initialFormData);
        });
    }, [selectedSubPlayer, teamChange, submitCounter, actionOptions]);
    const parseValue = (value) => {
        if (typeof value === 'number') {
            return value;
        }
        else if (typeof value === 'string') {
            const parsedValue = parseFloat(value);
            return isNaN(parsedValue) ? 0 : parsedValue;
        }
        else {
            return 0;
        }
    };
    const parseQuantityInput = (value) => {
        if (!/^\d*$/.test(value)) {
            return '';
        }
        if (value === '') {
            return '';
        }
        return Math.min(parseInt(value, 10), MAX_ACTION_QUANTITY).toString();
    };
    const handleFormChange = (formId, templateUri, value, point) => {
        setFormData((prevData) => {
            const newData = [...prevData];
            newData[formId] = {
                ...newData[formId],
                templateUri: templateUri,
                value: value,
                point: point,
            };
            return newData;
        });
    };
    const renderForms = () => {
        return actionOptions
            .filter((t) => !t.isBonus)
            .map((actionOption, index) => {
            var _a;
            const inputId = `number-action-input-${actionOption.id}-${index}`;
            return (_jsxs(React.Fragment, { children: [_jsxs("div", { className: style.ActionTemplate, children: [_jsx("input", { type: 'text', id: inputId, className: style.TextField, value: ((_a = formData[index]) === null || _a === void 0 ? void 0 : _a.value) || '', onChange: (e) => {
                                    const rawValue = e.target.value;
                                    const isOverLimit = /^\d+$/.test(rawValue) &&
                                        parseInt(rawValue, 10) > MAX_ACTION_QUANTITY;
                                    setQuantityLimitWarnings((warnings) => ({
                                        ...warnings,
                                        [index]: isOverLimit,
                                    }));
                                    const quantity = parseQuantityInput(rawValue);
                                    if (quantity || rawValue === '') {
                                        handleFormChange(index, actionOption.id, quantity, actionOption.points);
                                    }
                                }, "aria-label": actionOption.name, max: MAX_ACTION_QUANTITY, pattern: "\\d*", inputMode: "numeric" }), _jsx("label", { htmlFor: inputId, children: t(actionOption.identifier + '.name', actionOption.name) })] }), quantityLimitWarnings[index] && (_jsx("div", { className: style.limitHint, children: t('numberActionInput.submitLimitHint', 'Max 10 at a time. You can submit again for more actions.') }))] }, actionOption.id));
        });
    };
    const submitAction = async () => {
        var _a, _b, _c, _d;
        setLoading(true);
        let actionQuantityMap = new Map();
        formData.forEach((data) => {
            const quantity = Math.min(parseValue(data === null || data === void 0 ? void 0 : data.value), MAX_ACTION_QUANTITY);
            if ((data === null || data === void 0 ? void 0 : data.value) && quantity > 0) {
                const template = actionOptions.find((t) => t.id === data.templateUri);
                if (template)
                    actionQuantityMap.set(template, quantity);
            }
        });
        const previousScore = Number((actionTotal === null || actionTotal === void 0 ? void 0 : actionTotal.score) || 0);
        if (selectedBonusAction) {
            // for custom templates, use selectedBonusAction directly
            // for regular templates, try to find in actionOptions first
            let template = actionOptions.find((t) => t.id === selectedBonusAction.id);
            // if not found (custom template), use selectedBonusAction directly
            if (!template) {
                template = selectedBonusAction;
            }
            const updatedBonusQuantity = +bonusQuantity > 0 && +bonusQuantity > MAX_ACTION_QUANTITY
                ? MAX_ACTION_QUANTITY
                : +bonusQuantity;
            if (updatedBonusQuantity > 0) {
                actionQuantityMap.set(template, updatedBonusQuantity);
            }
        }
        try {
            const result = await withRetry(() => ActionSubmission.submit(action, actionQuantityMap, false, selectedSubPlayer));
            if (result && 'error' in result) {
                alert(result.error);
                return;
            }
            // submit success
            if (onScoreUpdated && result && 'actionTotal' in result) {
                const successResult = result;
                console.log(`Received updated action total: ${successResult.actionTotal.id} - score: ${successResult.actionTotal.score} - medal ${successResult.actionTotal.medal}`);
                // update the cache with the new action total
                const event = (_a = currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.attendsEvents) === null || _a === void 0 ? void 0 : _a[0];
                const key = `${selectedSubPlayer.id}-${teamChange.id}-${action.identifier}${(event === null || event === void 0 ? void 0 : event.id) ? `-${event.id}` : ''}`;
                loadedactionTotal.set(key, Promise.resolve(successResult.actionTotal));
                onScoreUpdated(successResult.actionTotal);
                setMedalScore(successResult.actionTotal.score);
                setActionTotal(successResult.actionTotal);
                setSubmitCounter(submitCounter + 1);
                if (successResult.justFinishedGame) {
                    setFinishedGameModal(successResult.justFinishedGame);
                }
                else {
                    const nextScore = Number(((_b = successResult.actionTotal) === null || _b === void 0 ? void 0 : _b.score) || previousScore);
                    const scoreDelta = nextScore - previousScore;
                    const youHave = t('numberActionInput.youHave', 'You have');
                    const removed = t('numberActionInput.removed', 'removed');
                    const earned = t('numberActionInput.earned', 'earned');
                    const num = Math.abs(Number.isFinite(scoreDelta) ? scoreDelta : 0);
                    const actionLabel = num === 1
                        ? t('word.action', 'Action')
                        : t('numberActionInput.points', 'Actions');
                    const forText = t('numberActionInput.for', 'for');
                    setSubmittedPointsMessage(`${youHave} ${scoreDelta < 0 ? removed : earned} ${num} ${actionLabel} ${successResult.user.id === user.id
                        ? ''
                        : `${forText} ${(_c = successResult.user) === null || _c === void 0 ? void 0 : _c.givenName} ${(_d = successResult.user) === null || _d === void 0 ? void 0 : _d.familyName}`}`);
                    setTimeout(() => {
                        setSubmittedPointsMessage('');
                    }, 4000);
                }
            }
            setFormData([]);
            setScorePreview(undefined);
            setQuantityLimitWarnings({});
            setSelectedBonusAction(null);
            setBonusQuantity(undefined);
        }
        catch (error) {
            console.error('Error submitting action:', error);
            alert(t('numberActionInput.submitErrorMessage', 'With so many Peace Actions being submitted I got a little flustered. Bear with us and kindly resubmit your action(s) again in a few moments.'));
        }
        finally {
            setLoading(false);
        }
    };
    const subPlayerHandler = (playerData) => {
        setSelectedSubPlayer(playerData);
    };
    let { t } = useTranslate();
    const onBonusTemplateSelected = (template) => {
        setSelectedBonusAction(template);
    };
    const updateScorePreview = async () => {
        let total = formData.reduce((acc, formData) => {
            if (formData && formData.value && formData.point != null) {
                const quantity = parseValue(formData.value);
                const limitedQuantity = Math.min(quantity, MAX_ACTION_QUANTITY);
                const points = parseValue(formData.point);
                const formTotal = limitedQuantity * points;
                return acc + formTotal;
            }
            return acc;
        }, 0);
        if (selectedBonusAction && bonusQuantity) {
            //make sure bonusQuantity is no bigger than 10
            let updatedBonusQuantity = +bonusQuantity > 0 && +bonusQuantity > MAX_ACTION_QUANTITY
                ? MAX_ACTION_QUANTITY
                : +bonusQuantity;
            if (updatedBonusQuantity !== bonusQuantity) {
                setBonusQuantity(updatedBonusQuantity);
            }
            // Ensure points is a valid number, default to 1 if undefined
            const bonusPoints = parseValue(selectedBonusAction.points) || 1;
            total += bonusPoints * updatedBonusQuantity;
        }
        setScorePreview(total);
    };
    useEffect(() => {
        updateScorePreview();
    }, [formData, bonusQuantity, selectedBonusAction]);
    return (_jsxs(_Fragment, { children: [isTeamLeader && (_jsx(SubmitAsSubPlayer, { onSubPlayerSelected: subPlayerHandler, selectedSubPlayer: selectedSubPlayer, teamId: teamChange === null || teamChange === void 0 ? void 0 : teamChange.id })), _jsxs("div", { className: style.NumberActionInput, children: [renderForms(), !isEventMode && (_jsx(BonusActionInput, { actionOptions: actionOptions, selected: selectedBonusAction, quantity: bonusQuantity, onSelected: onBonusTemplateSelected, onQuantityChanged: (quantity) => setBonusQuantity(parseInt(quantity.toString())), previousBonusActions: previousBonusActions, "aria-label": t('numberActionInput.bonusActionInput', 'Bonus Action Input') }, submitCounter)), _jsx("b", { children: t('word.peaceActions', 'Peace Actions') }), _jsxs("div", { className: style.ActionScore, children: [_jsx("input", { className: style.TextField, value: scorePreview || 0, readOnly: true, "aria-label": t('numberActionInput.scorePreview', 'Score Preview') }), medalScore != 0 && (_jsxs("p", { children: ["+ ", medalScore, " =", ' ', medalScore && scorePreview != null
                                        ? Number(medalScore) + Number(scorePreview)
                                        : 0] }))] }), _jsx("div", { className: style.centered, children: _jsxs(Button, { type: "button", variant: "outline", color: "primary", size: "small", onClick: submitAction, disabled: loading, children: [loading ? (_jsx(Spinner, { className: style.buttonSpinner, label: t('word.submitting', 'Submitting...') })) : null, _jsx("span", { children: t('word.submit', 'Submit') })] }) })] }), _jsx(Dialog.Root, { open: finishedGameModal, onOpenChange: (open) => {
                    if (!open)
                        setFinishedGameModal(false);
                }, children: _jsxs(Dialog.Content, { className: style.modalForm, children: [_jsxs("video", { autoPlay: true, loop: true, muted: true, playsInline: true, children: [_jsx("source", { src: asset('/images/Fire_Orange.mp4'), type: "video/mp4" }), _jsx("source", { src: asset('/images/Fire_Orange.webm'), type: "video/webm" })] }), _jsx(Dialog.Title, { children: t('word.congratulations', 'Congratulations!') }), _jsx(Dialog.Description, { children: t('numberActionInput.successMessageGame', 'You have completed this game successfully!') })] }) }), finishedGameModal ? _jsx(FinishedGameConfetti, {}) : null, _jsx(Dialog.Root, { open: !!submittedPointsMessage, onOpenChange: (open) => {
                    if (!open)
                        setSubmittedPointsMessage('');
                }, children: _jsxs(Dialog.Content, { className: style.modalForm, hideCloseIcon: true, children: [_jsxs("video", { autoPlay: true, loop: true, muted: true, playsInline: true, children: [_jsx("source", { src: asset('/images/double-check.mp4'), type: "video/mp4" }), _jsx("source", { src: asset('/images/double-check.webm'), type: "video/webm" })] }), _jsx(Dialog.Title, { children: t('numberActionInput.successMessage', 'Score submitted successfully!') }), _jsx(Dialog.Description, { children: submittedPointsMessage })] }) })] }));
};
//# sourceMappingURL=NumberActionInput.js.map