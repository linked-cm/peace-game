import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import style from './ResourceContent.module.css';
import { linkedComponent } from '../package.js';
import { Resource } from '../shapes/Resource.js';
import { asset } from '@_linked/core/utils/LinkedFileStorage';
const query = Resource.select((resource) => ({
    name: resource.name,
    // Keep the nested key explicit until core preserves leaf-property keys when
    // lowering aliased nested projections.
    image: resource.image.select((image) => ({
        contentUrl: image.contentUrl,
    })),
}));
export const ResourceContent = linkedComponent(query, ({ name, image, content }) => {
    const resourceImage = image;
    return (_jsxs("div", { className: style.ResourceContent, children: [_jsx("div", { className: style.bannerContainer, children: (resourceImage === null || resourceImage === void 0 ? void 0 : resourceImage.contentUrl) && (_jsx("img", { src: asset(resourceImage.contentUrl), alt: name, className: style.image })) }), _jsx("div", { className: style.Content, children: content })] }));
});
//# sourceMappingURL=ResourceContent.js.map