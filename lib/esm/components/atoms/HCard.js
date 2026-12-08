import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import style from './HCard.module.css';
import { Button } from '@_linked/primitives/components/Button';
import { cl } from '@_linked/react/utils/ClassNames';
import { ImageView } from '@_linked/schema/components/ImageView';
import { asset } from '@_linked/core/utils/LinkedFileStorage';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
function HCard({ name, buttonText, bottomSection, description, image, onClick, }) {
    // render image based on the type of image prop
    const renderImage = () => {
        if (typeof image === 'string') {
            return _jsx("img", { src: asset(image), alt: name, className: style.image });
        }
        else if (image instanceof ImageObject) {
            return _jsx(ImageView, { of: image, alt: name, className: style.image });
        }
        return null;
    };
    return (_jsxs("div", { className: cl(style.MainCard, bottomSection && style.withFooter), onClick: onClick, children: [_jsxs("div", { className: style.Card, children: [_jsx("div", { className: style.CardImage, children: renderImage() }), _jsxs("div", { className: style.HCardContent, children: [_jsxs("div", { className: cl(style.HCardDescription, description && style.withDescription), children: [_jsx("h3", { children: name }), description ? _jsx("p", { children: description }) : null] }), _jsxs(Button, { type: "button", variant: "solid", className: style.HCardButton, children: [_jsx("img", { src: asset('/images/icons/ArrowIcon.svg'), alt: "Card Button" }), buttonText ? _jsx("p", { children: buttonText }) : null] })] })] }), bottomSection ? _jsx(BottomSection, {}) : null] }));
}
const BottomSection = () => {
    const [isCompleted, setIsCompleted] = useState(false);
    return (_jsx("div", { className: style.BottomSection, onClick: () => setIsCompleted((prevState) => !prevState), children: isCompleted ? (_jsxs("div", { className: style.Completed, children: [_jsxs("div", { className: style.StatusSection, children: [_jsx("img", { src: asset('/images/icons/MdCheckCircleOutline.svg'), alt: "Button Icon", width: "28px" }), _jsx("p", { children: "Completed" })] }), _jsxs("div", { className: style.EditSection, children: [_jsx("img", { src: asset('/images/icons/MdEditIcon.svg'), alt: "Button Icon", width: "18px" }), _jsx("p", { children: "Edit" })] })] })) : (_jsxs("div", { className: style.Complete, children: [_jsx("img", { src: asset('/images/icons/MdCheckCircleOutline.svg'), alt: "Button Icon", width: "22px" }), _jsx("p", { children: "Complete" })] })) }));
};
export default HCard;
//# sourceMappingURL=HCard.js.map