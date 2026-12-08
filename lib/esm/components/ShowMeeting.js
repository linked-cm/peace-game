import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import style from './ShowMeeting.module.css';
import { linkedComponent } from '../package.js';
import { Meeting } from '../shapes/Meeting.js';
//TODO: replace SHAPE with an actual Shape class
export const ShowMeeting = linkedComponent(Meeting.select((meeting) => ({
    name: meeting.name,
    startDate: meeting.startDate,
})), ({ name, startDate }) => {
    return (_jsx("div", { className: style.Content, children: _jsxs(_Fragment, { children: [_jsx("div", { className: style.TopicName, children: _jsx("h3", { children: name }) }), _jsx("div", { className: style.DateTime, children: _jsx("h4", { children: startDate.toString() }) })] }) }));
});
//# sourceMappingURL=ShowMeeting.js.map