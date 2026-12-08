import React from 'react';
import type { QResult } from '@_linked/core/queries/SelectQuery';
import type { ImageObject } from '@_linked/schema/shapes/ImageObject';
interface Thumbnail {
    topicWithBadges?: boolean;
    name: string;
    category?: string;
    progress?: string;
    image?: QResult<ImageObject, {
        contentUrl?: string;
    }>;
    identifier: string;
    className?: string;
}
declare function Thumbnail({ topicWithBadges, name, category, progress, image, identifier, ...restProps }: Thumbnail): React.JSX.Element;
export default Thumbnail;
