const owners = new WeakMap();

export function present(overlay, title, close) {
    owners.set(overlay, document.activeElement);
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', title);
    overlay.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            event.preventDefault();
            close();
        }
    });
    document.body.appendChild(overlay);
    overlay.querySelector('button').focus({ preventScroll: true });
}

export function dismiss(overlay) {
    overlay.remove();
    owners.get(overlay)?.focus({ preventScroll: true });
    owners.delete(overlay);
}

export function trapTabFocus(container, event) {
    const controls = [...container.querySelectorAll('summary, a[href], button:enabled, input:enabled, select:enabled, textarea:enabled, [tabindex]:not([tabindex="-1"])')]
        .filter(el => el.getClientRects().length && !el.closest('[hidden],.hidden,[inert]'));
    const first = controls[0], last = controls.at(-1);
    const edge = event.shiftKey ? first : last;
    if (!first || document.activeElement === edge || !container.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
    }
}
