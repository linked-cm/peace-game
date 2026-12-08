import { jsx as _jsx } from "react/jsx-runtime";
import Thumbnail from '../atoms/Thumbnail.js';
import { linkedComponent } from '../../package.js';
import { Action } from '../../shapes/Action.js';
import { useTranslate } from '@tolgee/react';
const query = Action.select((action) => ({
    name: action.name,
    category: action.category,
    identifier: action.identifier,
    /**
     * Temporary workaround for a core nested-projection alias bug.
     *
     * The explicit key prevents `contentUrl` from being returned as `image.image`.
     * After core fixes nested array projections, restore `[image.contentUrl]` and
     * verify Team Progress images before removing this workaround.
     */
    image: action.image.select((image) => ({
        contentUrl: image.contentUrl,
    })),
}));
export const ActionThumbnail = linkedComponent(query, ({ name, category, identifier, image }) => {
    const { t } = useTranslate();
    const prefix = 'thumbnail';
    return (_jsx(Thumbnail, { name: t(prefix + '.action' + identifier, name), category: category, image: image, identifier: identifier }));
});
//# sourceMappingURL=ActionThumbnail.js.map