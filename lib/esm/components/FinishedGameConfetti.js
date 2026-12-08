import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Confetti from 'react-confetti';
/**
 * Full-viewport confetti for the finished-game dialog. Must not live inside
 * Dialog.Content — that box is 450×300 and clips the canvas.
 */
export function FinishedGameConfetti() {
    const [size, setSize] = useState({ width: 0, height: 0 });
    useEffect(() => {
        const update = () => setSize({ width: window.innerWidth, height: window.innerHeight });
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);
    if (!size.width || !size.height || typeof document === 'undefined') {
        return null;
    }
    return createPortal(_jsx(Confetti, { width: size.width, height: size.height, style: {
            position: 'fixed',
            inset: 0,
            // Above Dialog overlay (--z-modal) and Content (+1).
            zIndex: 10002,
            pointerEvents: 'none',
        } }), document.body);
}
//# sourceMappingURL=FinishedGameConfetti.js.map