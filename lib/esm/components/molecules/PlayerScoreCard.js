import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import style from './PlayerScoreCard.module.css';
import { linkedComponent } from '../../package.js';
import { ActionTotal } from '../../shapes/ActionTotal.js';
import { useTranslate } from '@tolgee/react';
import { getMedalType } from '../../utils/medal.js';
import { asset } from '@_linked/core/utils/LinkedFileStorage';
const query = ActionTotal.select((t) => ({
    identifier: t.action.identifier,
    actionName: t.action.name,
    //TODO: allow select on single QShape, then: action: t.action.select(action => [action.name,action.identifier]),
    medal: t.medal,
    points: t.score,
}));
export const PlayerScoreCard = linkedComponent(query, ({ identifier, actionName, medal, points }) => {
    let { t } = useTranslate('common');
    let isMedal = getMedalType(medal) === 'bronze' ||
        getMedalType(medal) === 'silver' ||
        getMedalType(medal) === 'gold';
    let image;
    if (isMedal) {
        image = `/images/medals/${actionName.name.toLowerCase()}-${getMedalType(medal)}.webp`;
    }
    return (_jsxs("div", { className: style.PlayerScoreCard, children: [_jsxs("div", { className: style.text, children: [_jsx("p", { children: t('word.action', 'Action') + ' ' + identifier }), _jsx("h2", { children: actionName.name })] }), isMedal ? (_jsx("img", { src: asset(image), className: style.image })) : (_jsxs("video", { autoPlay: true, loop: true, muted: true, playsInline: true, className: style.image, children: [_jsx("source", { src: asset('/images/Fire_Orange.mp4'), type: "video/mp4" }), _jsx("source", { src: asset('/images/Fire_Orange.webm'), type: "video/webm" })] })), _jsxs("p", { children: [points, ' ', points === 1
                        ? t('word.action', 'action')
                        : t('word.actions', 'actions')] })] }));
});
// this component copy from `PlayerScoreCard` without linkedComponent
export const PlayerScore = ({ identifier, actionName, medal, points }) => {
    let { t } = useTranslate('common');
    let isMedal = getMedalType(medal) === 'bronze' ||
        getMedalType(medal) === 'silver' ||
        getMedalType(medal) === 'gold';
    let image;
    if (isMedal) {
        image = `/images/medals/${actionName === null || actionName === void 0 ? void 0 : actionName.toLowerCase()}-${getMedalType(medal)}.webp`;
    }
    return (_jsxs("div", { className: style.PlayerScoreCard, children: [_jsxs("div", { className: style.text, children: [_jsx("p", { children: t('word.action', 'Action') + ' ' + identifier }), _jsx("h2", { children: actionName })] }), _jsx("div", { style: { minWidth: '100px' }, children: isMedal ? (_jsx("img", { src: asset(image), className: style.image })) : (_jsxs("video", { autoPlay: true, loop: true, muted: true, playsInline: true, className: style.image, children: [_jsx("source", { src: asset('/images/Fire_Orange.mp4'), type: "video/mp4" }), _jsx("source", { src: asset('/images/Fire_Orange.webm'), type: "video/webm" })] })) }), _jsxs("p", { children: [points, ' ', points === 1
                        ? t('word.action', 'action')
                        : t('word.actions', 'actions')] })] }));
};
//# sourceMappingURL=PlayerScoreCard.js.map