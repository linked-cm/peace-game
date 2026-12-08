import React from 'react';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { QResult } from '@_linked/core/queries/SelectQuery';
interface HCardProps {
    name: string;
    buttonText?: string;
    bottomSection?: boolean;
    description?: string;
    image?: ImageObject | QResult<ImageObject> | string;
    onClick?: () => void;
}
declare function HCard({ name, buttonText, bottomSection, description, image, onClick, }: HCardProps): React.JSX.Element;
export default HCard;
