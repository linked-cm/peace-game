import React from 'react';
import { Shape } from '@_linked/core/shapes/Shape';
import { Player } from '../../shapes/Player.js';
import { type ActionTotalResult } from '../../shapes/ActionTotal.js';
interface ImageUploadProps {
    uploadUrl: string;
    of: Shape;
    property: string;
    subPlayer: Player;
    limit?: number;
    thumbnailWidth?: number;
    thumbnailHeight?: number;
    onCallback?: (actionTotal: ActionTotalResult) => void;
    isLoading?: boolean;
}
export declare function ImageUpload({ uploadUrl, of, subPlayer, property, limit, thumbnailWidth, thumbnailHeight, onCallback, isLoading, }: ImageUploadProps): React.JSX.Element;
export {};
