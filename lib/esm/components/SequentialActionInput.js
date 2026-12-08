import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * NOTE: SequentialActionInput has been refactored to accept actionTemplates as props
 * instead of using internal queries. This component needs better testing as it's not
 * currently used anywhere in the application. Consider adding bonus action support
 * and ensuring proper template resolution for custom templates.
 */
import { useTranslate } from '@tolgee/react';
import { Button } from '@_linked/primitives/components/Button';
import { cl } from '@_linked/react/utils/ClassNames';
import { useEffect, useState } from 'react';
import { ActionSubmission, } from '../shapes/ActionSubmission.js';
import style from './SequentialActionInput.module.css';
import { withRetry } from '../utils/helper.js';
export const SequentialActionInput = ({ actionTotal, actionOptions, onSubmitted, }) => {
    const [checkedItems, setCheckedItems] = useState([]);
    const [disabledCheckbox, setDisabledCheckbox] = useState({});
    const [loading, setLoading] = useState(false);
    const { t } = useTranslate();
    useEffect(() => {
        ActionSubmission.getActionSubmissionByAction(actionTotal).then((response) => {
            var _a;
            // Options submitted before show as checked and cannot be unchecked.
            const submittedOptionIds = [];
            const newTemplates = {};
            ((_a = response === null || response === void 0 ? void 0 : response.actionSubmissions) !== null && _a !== void 0 ? _a : []).forEach((item) => {
                var _a;
                const optionId = (_a = item.option) === null || _a === void 0 ? void 0 : _a.id;
                if (!optionId)
                    return;
                submittedOptionIds.push(optionId);
                newTemplates[optionId] = true;
            });
            setCheckedItems((prev) => [...prev, ...submittedOptionIds]);
            setDisabledCheckbox(newTemplates);
        });
    }, []);
    const selectTemplate = (event, index) => {
        const checkedValue = event.target.value;
        const isChecked = event.target.checked;
        if (isChecked) {
            setCheckedItems([...checkedItems, checkedValue]);
            //TODO :@abhi, I dont think this is needed? .disabled is never used anywhere?
            // //disable or enable checkbox
            // actionTemplates.forEach((singleCheckbox, i, array) => {
            //   const lastItem = i === array.length - 1;
            //
            //   if (i === index && !lastItem) {
            //     let nextCheckbox = actionTemplates[i + 1];
            //
            //     nextCheckbox.disabled = false;
            //   }
            // });
        }
        else {
            setCheckedItems(checkedItems.filter((item) => item !== checkedValue));
            //disable or enable checkbox
            // actionTemplates.forEach((singleCheckbox, i, array) => {
            //   const firstItem = i === 0;
            //   if (firstItem) {
            //     return;
            //   }
            //   if (i > index && index !== array.length - 1) {
            //     singleCheckbox.disabled = true;
            //   }
            // });
        }
    };
    const submitAction = async () => {
        let actionQuantityMap = new Map();
        checkedItems.forEach((templateId) => {
            // Find template in actionTemplates instead of using getFromURI
            let template = actionOptions.find((t) => t.id === templateId);
            if (template) {
                actionQuantityMap.set(template, 1);
            }
            else {
                console.warn(`Template not found for id: ${templateId}`);
            }
        });
        setLoading(true);
        try {
            const result = await withRetry(() => ActionSubmission.submit(actionTotal, actionQuantityMap, true));
            // submit success
            if (onSubmitted && result && 'actionTotal' in result) {
                const successResult = result;
                onSubmitted(successResult.actionTotal, successResult.actions, successResult.justFinishedGame);
            }
        }
        catch (error) {
            console.error('Error submitting action:', error);
            alert(t('sequentialActionInput.submitErrorMessage', 'With so many Peace Actions being submitted I got a little flustered. Bear with us and kindly resubmit your action(s) again in a few moments.'));
        }
        finally {
            setLoading(false);
        }
    };
    return (
    // checkbox group wrapper
    _jsxs("div", { className: style.wrapper, "aria-label": t('sequentialActionInput.wrapper', 'Sequential Action Input'), children: [actionOptions.map((actionOption, index) => {
                // checkbox item when checked
                const isChecked = checkedItems.includes(actionOption.id)
                    ? style.isChecked
                    : null;
                // checkbox item when disabled
                const isDisabled = disabledCheckbox[actionOption.id]
                    ? style.isDisabled
                    : null;
                return (
                // checkbox item
                _jsx("div", { className: cl(style.item, isChecked), "aria-label": t(actionOption.identifier + '.name', actionOption.name), children: _jsxs("label", { className: style.label, children: [_jsx("input", { type: 'checkbox', value: actionOption.id, checked: checkedItems.includes(actionOption.id), onChange: (event) => selectTemplate(event, index), disabled: disabledCheckbox[actionOption.id], className: cl(style.checkbox, isDisabled), "aria-checked": checkedItems.includes(actionOption.id), "aria-disabled": disabledCheckbox[actionOption.id] }, actionOption.id), _jsx("span", { children: t(actionOption.identifier + '.name', actionOption.name) })] }) }, actionOption.id));
            }), _jsx(Button, { type: "button", variant: "outline", onClick: submitAction, className: style.center, disabled: loading, "aria-label": t('word.submitButton', 'Submit Button'), children: loading ? (_jsx("span", { children: t('word.submitting', 'Submitting...') })) : (_jsx("span", { children: t('word.submit', 'Submit') })) })] }));
};
//# sourceMappingURL=SequentialActionInput.js.map