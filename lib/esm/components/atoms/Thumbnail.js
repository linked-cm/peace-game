import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import style from './Thumbnail.module.css';
import { cl } from '@_linked/react/utils/ClassNames';
import { useStyles } from '@_linked/react/utils/Hooks';
import { asset } from '@_linked/core/utils/LinkedFileStorage';
function Thumbnail({ topicWithBadges, name, category, progress, image, identifier, ...restProps }) {
    // restProps receive additional styles-related props
    // such as margin/padding from parent component
    restProps = useStyles(restProps, style.Thumbnail);
    const imageUrl = (image === null || image === void 0 ? void 0 : image.contentUrl) ? asset(image.contentUrl) : undefined;
    return (_jsxs("div", { ...restProps, children: [_jsx("div", { className: style.ThumbnailImage, children: _jsx("img", { src: imageUrl, alt: name }) }), _jsxs("div", { className: style.ThumbnailContent, children: [_jsx("div", { className: cl(style.ContentHeader, topicWithBadges && style.withBadges), children: topicWithBadges ? (_jsxs(_Fragment, { children: [_jsx("h5", { children: name }), _jsxs("div", { className: style.ContentIcon, children: [_jsx("img", { src: asset('/images/icons/PlanIcon1.svg'), alt: "Card Icon", width: "20px" }), _jsx("img", { src: asset('/images/icons/PlanIcon2.svg'), alt: "Card Icon", width: "20px" })] })] })) : (_jsx("h3", { className: style.SmallTitle, children: name })) }), _jsxs("div", { className: style.ContentAction, children: [progress && _jsx("h3", { children: progress }), category && _jsx("h3", { className: style.Category, children: category }), identifier && _jsxs("h5", { children: ["Action ", identifier] })] })] })] }));
}
export default Thumbnail;
//# sourceMappingURL=Thumbnail.js.map