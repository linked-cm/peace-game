import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import style from './VCard.module.css';
import { Button } from '@_linked/primitives/components/Button';
import { cl } from '@_linked/react/utils/ClassNames';
import { asset } from '@_linked/core/utils/LinkedFileStorage';
function Card({ image, imageDescription, title, subTitle, description, onClick, classNames, }) {
    return (_jsxs("div", { className: cl(style.Card, classNames), onClick: onClick, children: [_jsx("div", { className: style.CardImage, style: {
                    backgroundImage: `url(${asset(image || '/images/card_img.avif')})`,
                }, title: imageDescription || 'Card Image' }), _jsxs("div", { className: style.CardContent, children: [_jsxs("div", { className: style.CardDescription, children: [_jsx("h2", { children: title }), _jsx("h4", { children: subTitle }), _jsx("p", { children: description })] }), _jsx(Button, { type: "button", variant: "solid", className: style.CardButton, children: _jsx("img", { src: asset('/images/icons/ArrowIcon.svg'), alt: "Card Button", width: "34px" }) })] })] }));
}
export default Card;
//# sourceMappingURL=VCard.js.map