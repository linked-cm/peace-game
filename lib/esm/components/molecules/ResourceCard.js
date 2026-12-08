import { jsx as _jsx } from "react/jsx-runtime";
import { linkedComponent } from '../../package.js';
import HCard from '../atoms/HCard.js';
import { Resource } from '../../shapes/Resource.js';
import { useTranslate } from '@tolgee/react';
const query = Resource.select((resource) => ({
    name: resource.name,
    description: resource.description,
    // Keep the nested key explicit until core preserves leaf-property keys when
    // lowering aliased nested projections.
    image: resource.image.select((image) => ({
        contentUrl: image.contentUrl,
    })),
    identifier: resource.identifier,
}));
export const ResourceCard = linkedComponent(query, ({ name, description, image, identifier, onClick }) => {
    const { t } = useTranslate();
    const prefix = 'resources';
    const resourceImage = image;
    return (_jsx(HCard, { name: t(prefix + '.name.' + identifier, name), description: t(prefix + '.desc.' + identifier, description), image: resourceImage === null || resourceImage === void 0 ? void 0 : resourceImage.contentUrl, onClick: onClick }));
});
//# sourceMappingURL=ResourceCard.js.map