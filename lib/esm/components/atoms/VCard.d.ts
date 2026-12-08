import React from 'react';
declare function Card({ image, imageDescription, title, subTitle, description, onClick, classNames, }: {
    image?: string;
    imageDescription?: string;
    title?: React.ReactNode | string;
    subTitle?: React.ReactNode | string;
    description?: React.ReactNode | string;
    classNames?: string;
    onClick?: () => void;
}): React.JSX.Element;
export default Card;
