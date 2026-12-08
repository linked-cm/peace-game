import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import style from './TeamBadge.module.css';
import { useTranslate } from '@tolgee/react';
const TeamBadge = ({ medalImage, medalNumber, medalDescription, }) => {
    const { t } = useTranslate();
    return (_jsxs("div", { className: style.container, children: [_jsxs("div", { className: style.title, children: [_jsx("img", { src: medalImage, alt: "medal" }), _jsx("h1", { children: medalNumber })] }), _jsx("div", { className: style.description, children: _jsx("p", { children: t('medal.' + medalDescription, medalDescription) }) })] }));
};
export default TeamBadge;
//# sourceMappingURL=TeamBadge.js.map