import React from 'react';
interface TeamBadgeProps {
    medalImage: string;
    medalNumber: number | string;
    medalDescription: string;
}
declare const TeamBadge: ({ medalImage, medalNumber, medalDescription, }: TeamBadgeProps) => React.JSX.Element;
export default TeamBadge;
