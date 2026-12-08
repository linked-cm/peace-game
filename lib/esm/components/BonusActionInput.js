import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useTranslate } from '@tolgee/react';
import { Button } from '@_linked/primitives/components/Button';
import { Combobox } from '@_linked/primitives/components/Combobox';
import { Dialog } from '@_linked/primitives/components/Dialog';
import { Input } from '@_linked/primitives/components/Input';
import { Textarea } from '@_linked/primitives/components/Textarea';
import { useRef, useState } from 'react';
import { ActionOption, } from '../shapes/ActionOption.js';
import style from './BonusActionInput.module.css';
export const BonusActionInput = ({ actionOptions, onSelected, selected, quantity, previousBonusActions, onQuantityChanged, }) => {
    var _a, _b, _c, _d;
    const { t } = useTranslate();
    const triggerRef = useRef(null);
    const [showModal, setShowModal] = useState(false);
    const [actionNameFilled, setActionNameFilled] = useState(false);
    const [customTemplate, setCustomTemplate] = useState(null);
    const setSelectedTemplate = (template) => {
        onSelected(template);
        //if the user did not fill in a quantity already, we set it to 1 when they select an option
        if (!quantity || quantity < 0) {
            onQuantityChanged(1);
        }
        if (quantity > 10) {
            onQuantityChanged(10);
        }
    };
    // check if points value is valid
    const isValidPoints = (points) => {
        return points !== null && points !== undefined && !isNaN(Number(points));
    };
    // find template in previous bonus actions
    const findTemplateInPreviousActions = (value) => {
        return previousBonusActions === null || previousBonusActions === void 0 ? void 0 : previousBonusActions.find((action) => action.id === value);
    };
    // handle option selection for bonus actions
    const onOptionSelected = async (selectedOption) => {
        var _a;
        if (!selectedOption)
            return;
        if (selectedOption.value === 'add_your_own') {
            setShowModal(true);
            return;
        }
        // get the template from actionOptions first
        let template = actionOptions.find((action) => action.id === selectedOption.value);
        // if not found in actionOptions, try previousBonusActions (custom templates)
        if (!template) {
            template = findTemplateInPreviousActions(selectedOption.value);
        }
        // if template has invalid points, try to find it in previousBonusActions
        if (template && !isValidPoints(template.points)) {
            template =
                (_a = findTemplateInPreviousActions(selectedOption.value)) !== null && _a !== void 0 ? _a : template;
        }
        if (template) {
            setSelectedTemplate(template);
        }
    };
    const addPeaceAction = async () => {
        if (peaceActionValue.actionName == '') {
            setActionNameFilled(true);
            return;
        }
        else {
            const customTemplate = await ActionOption.create({
                name: peaceActionValue.actionName,
                description: peaceActionValue.description,
                isCustom: true,
                isBonus: true,
                points: 1,
            });
            setCustomTemplate(customTemplate);
            setSelectedTemplate(customTemplate);
            setShowModal(false);
        }
    };
    let arrayOfBonuses = [];
    const [peaceActionValue, setPeaceActionValue] = useState({
        actionName: '',
        description: '',
    });
    arrayOfBonuses = actionOptions
        .filter((action) => action.isBonus)
        .map((action) => {
        return actionTemplateToOption(action, t);
    });
    //add the previous bonus actions to the array, after converting them to options
    if (previousBonusActions) {
        arrayOfBonuses = arrayOfBonuses.concat(previousBonusActions.map((action) => actionTemplateToOption(action, t)));
    }
    //if user filled in custom option
    if (customTemplate) {
        arrayOfBonuses.push(actionTemplateToOption(customTemplate, t));
    }
    arrayOfBonuses.push({
        value: 'add_your_own',
        label: t('word.addYourOwn', 'Add your own... +'),
    });
    // }
    return (_jsxs("div", { className: style.BonusActionInput, children: [_jsx("label", { className: style.bonusLabel, children: t('word.bonus', 'Bonus') }), _jsxs("div", { className: style.bonusRow, children: [_jsx(Input, { maxLength: 2, value: !isNaN(quantity) && quantity > 0
                            ? quantity > 10
                                ? '10'
                                : quantity.toString()
                            : '', onChange: (e) => onQuantityChanged(Number(e.target.value)), className: style.bonusInput, "aria-label": t('bonusActionInput.quantity', 'Quantity') }), _jsxs(Combobox.Root, { className: style.select, value: (_a = selected === null || selected === void 0 ? void 0 : selected.id) !== null && _a !== void 0 ? _a : '', displayValue: (_d = (_c = (_b = arrayOfBonuses.find((option) => option.value === (selected === null || selected === void 0 ? void 0 : selected.id))) === null || _b === void 0 ? void 0 : _b.label) !== null && _c !== void 0 ? _c : selected === null || selected === void 0 ? void 0 : selected.name) !== null && _d !== void 0 ? _d : '', onValueChange: (value) => {
                            if (value === 'add_your_own') {
                                // Open after the menu closes, or the same click dismisses the dialog.
                                window.setTimeout(() => setShowModal(true), 0);
                                return;
                            }
                            onOptionSelected({ value });
                        }, children: [_jsx(Combobox.Trigger, { ref: triggerRef, "aria-label": t('bonusActionInput.select', 'Select bonus action'), placeholder: t('bonusActionInput.select', 'Select bonus action') }), _jsx(Combobox.Content, { className: style.menu, children: _jsxs(Combobox.List, { children: [_jsx(Combobox.Empty, { children: t('bonusActionInput.noActions', 'No actions found') }), arrayOfBonuses.map((option) => (_jsx(Combobox.Item, { value: option.value, keywords: [option.label, option.description].filter((part) => Boolean(part)), children: option.value === 'add_your_own' ? (_jsx("span", { className: style.addYourOwnPeaceAction, children: option.label })) : (_jsxs("div", { className: style.selectOptionListItem, children: [_jsx("h3", { children: option.label }), option.description && _jsx("p", { children: option.description })] })) }, option.value)))] }) })] })] }), _jsx(Dialog.Root, { open: showModal, onOpenChange: (open) => setShowModal(open), children: _jsxs(Dialog.Content, { className: style.actionModal, onCloseAutoFocus: (event) => {
                        var _a;
                        event.preventDefault();
                        (_a = triggerRef.current) === null || _a === void 0 ? void 0 : _a.focus();
                    }, children: [_jsx(Dialog.Title, { className: style.modalTitle, children: t('bonusActionInput.addYourAction', 'Add Your Peace Action') }), _jsx("label", { children: t('bonusActionInput.actionName', 'Action Name').toUpperCase() }), _jsx(Input, { size: "small", maxLength: 30, value: peaceActionValue.actionName, onChange: (e) => {
                                setActionNameFilled(false);
                                setPeaceActionValue({
                                    ...peaceActionValue,
                                    actionName: e.target.value,
                                });
                            }, "aria-invalid": actionNameFilled, "aria-label": t('bonusActionInput.actionName', 'Action Name') }), actionNameFilled && (_jsx("p", { className: style.helperText, children: t('bonusActionInput.actionNameRequired', 'Please fill in an action name!') })), _jsx("label", { children: t('bonusActionInput.shortDescription', 'Short Description').toUpperCase() }), _jsx(Textarea, { maxLength: 180, className: style.textArea, value: peaceActionValue.description, onChange: (e) => {
                                setPeaceActionValue({
                                    ...peaceActionValue,
                                    description: e.target.value,
                                });
                            }, "aria-label": t('bonusActionInput.shortDescription', 'Short Description') }), _jsx(Button, { type: "button", variant: "outline", color: "primary", size: "small", className: style.addButton, onClick: addPeaceAction, children: t('bonusActionInput.addAction', 'Add') }), _jsx(Dialog.Description, { className: style.note, children: t('bonusActionInput.note', 'When creating a Peace Action make sure that it meets or exceeds the current actions in this category. Assign your new action the value of 1 Peace Action. (We will be reviewing all bonus actions and adding some to the bonus section for all players.)') })] }) })] }));
};
function actionTemplateToOption(
// action:
//   | QResult<Topic, { description: string; name: string; identifier: string }>
//   | ActionTemplate,
action, t) {
    var _a;
    return {
        value: action.id,
        description: action.description &&
            t(action.identifier + '.description', action.description),
        label: t(action.identifier + '.name', (_a = action.name) === null || _a === void 0 ? void 0 : _a.replace(/(^\w{1})|(\s+\w{1})/g, (letter) => letter.toUpperCase())),
        points: action.points,
        isBonus: action.isBonus,
        isCustom: action.isCustom,
    };
}
//# sourceMappingURL=BonusActionInput.js.map