// Small, bounded magnetic movement. CSS translate stays separate from Motion's transforms.
export function setupMagnets(root = document) {
    const media = matchMedia('(min-width: 640px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let deactivate;
    const activate = () => {
        deactivate?.();
        deactivate = null;
        if (!media.matches) return;
        const items = [...root.querySelectorAll('[data-magnet]')].slice(0, 3).map(element => ({ element, x: 0, y: 0, vx: 0, vy: 0 }));
        if (!items.length) return;
        let pointer = null;
        let raf = 0;
        let last = 0;
        const frame = now => {
            raf = 0;
            const dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 1 / 30);
            last = now;
            let busy = false;
            for (const item of items) {
                const { element } = item;
                let tx = 0, ty = 0;
                const focused = element.contains(document.activeElement);
                const disabled = element.matches(':disabled, [aria-disabled="true"]');
                if (pointer && !focused && !disabled && !document.hidden) {
                    const rect = element.getBoundingClientRect();
                    const dx = pointer.x - (rect.left - item.x + rect.width / 2);
                    const dy = pointer.y - (rect.top - item.y + rect.height / 2);
                    if (Math.abs(dx) < rect.width / 2 + 48 && Math.abs(dy) < rect.height / 2 + 48) {
                        tx = dx / 20;
                        ty = dy / 20;
                        const length = Math.hypot(tx, ty);
                        if (length > 7.5) { tx *= 7.5 / length; ty *= 7.5 / length; }
                    }
                }
                item.vx += ((tx - item.x) * 180 - item.vx * 24) * dt;
                item.vy += ((ty - item.y) * 180 - item.vy * 24) * dt;
                item.x += item.vx * dt;
                item.y += item.vy * dt;
                const length = Math.hypot(item.x, item.y);
                if (length > 8) { item.x *= 8 / length; item.y *= 8 / length; }
                if (Math.abs(tx - item.x) + Math.abs(ty - item.y) + Math.abs(item.vx) + Math.abs(item.vy) > .015) busy = true;
                else { item.x = tx; item.y = ty; item.vx = item.vy = 0; }
                if (item.x || item.y) element.style.translate = `${item.x.toFixed(3)}px ${item.y.toFixed(3)}px`;
                else element.style.removeProperty('translate');
            }
            if (busy) raf = requestAnimationFrame(frame);
            else last = 0;
        };
        const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
        const move = event => {
            if (event.pointerType !== 'mouse') return;
            pointer = { x: event.clientX, y: event.clientY };
            wake();
        };
        const reset = () => { pointer = null; wake(); };
        const visibility = () => {
            if (document.hidden) {
                cancelAnimationFrame(raf); raf = 0; last = 0; pointer = null;
                items.forEach(item => { item.x = item.y = item.vx = item.vy = 0; item.element.style.removeProperty('translate'); });
            }
        };
        window.addEventListener('pointermove', move, { passive: true });
        window.addEventListener('scroll', reset, { passive: true });
        window.addEventListener('blur', reset);
        document.documentElement.addEventListener('pointerleave', reset);
        document.addEventListener('focusin', reset);
        document.addEventListener('visibilitychange', visibility);
        deactivate = () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('pointermove', move);
            window.removeEventListener('scroll', reset);
            window.removeEventListener('blur', reset);
            document.documentElement.removeEventListener('pointerleave', reset);
            document.removeEventListener('focusin', reset);
            document.removeEventListener('visibilitychange', visibility);
            items.forEach(({ element }) => element.style.removeProperty('translate'));
        };
    };
    media.addEventListener('change', activate);
    activate();
    return () => { media.removeEventListener('change', activate); deactivate?.(); };
}
