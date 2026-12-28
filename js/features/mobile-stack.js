(function () {
    const SG = window.SG = window.SG || {};

    // The same native disclosure owns every filter. On wider screens it becomes a
    // permanently open group, not a clickable summary that can hide the controls.
    function initFilterDisclosure() {
        const panel = document.getElementById('product-filters');
        const summary = panel?.querySelector('summary');
        if (!summary || !window.matchMedia) return;
        const wide = window.matchMedia('(min-width: 768px)');
        let previousWide, mobileOpen = panel.open;
        function sync() {
            if (previousWide === false) mobileOpen = panel.open;
            const priorFocus = document.activeElement;
            panel.open = wide.matches || mobileOpen;
            summary.hidden = wide.matches;
            if (wide.matches && priorFocus === summary) {
                panel.querySelector('button:enabled,select:enabled')?.focus();
            } else if (!panel.open && panel.contains(priorFocus)) {
                summary.focus();
            }
            previousWide = wide.matches;
        }
        sync();
        if (wide.addEventListener) wide.addEventListener('change', sync);
        else wide.addListener(sync);
    }

    function initMobileStack() {
        if (SG.mobileInitialized) return;
        initFilterDisclosure();
        const BREAKPOINT = 1024;
        const fab = document.getElementById('mobile-stack-fab');
        const sidebar = document.getElementById('stack-sidebar');
        const stackCount = document.getElementById('stack-count');
        const badge = document.getElementById('fab-count');
        if (!fab || !sidebar || !sidebar.firstElementChild) return;
        SG.mobileInitialized = true;

        const content = sidebar.firstElementChild;
        const placeholder = document.createComment('mobile-stack-content');
        sidebar.insertBefore(placeholder, content);

        const overlay = document.createElement('div');
        overlay.id = 'mobile-stack-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-hidden', 'true');
        overlay.setAttribute('aria-label', SG.state.lang === 'cs' ? 'Zásobník doplňků' : 'Supplement stack');
        const inner = document.createElement('div');
        inner.className = 'stack-inner relative';
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'stack-close-btn';
        closeBtn.setAttribute('aria-label', SG.state.lang === 'cs' ? 'Zavřít zásobník' : 'Close stack');
        closeBtn.innerHTML = SG.ui.icon('close');
        inner.appendChild(closeBtn);
        overlay.appendChild(inner);
        document.body.appendChild(overlay);
        SG.mobileOverlay = overlay;
        fab.setAttribute('aria-controls', overlay.id);
        fab.setAttribute('aria-expanded', 'false');
        let previousFocus = null;

        function openStack() {
            if (window.innerWidth >= BREAKPOINT || overlay.classList.contains('active')) return;
            previousFocus = document.activeElement;
            if (SG.refreshMobileLabels) SG.refreshMobileLabels();
            inner.appendChild(content);
            overlay.classList.add('active');
            overlay.setAttribute('aria-hidden', 'false');
            document.body.classList.add('stack-open');
            fab.setAttribute('aria-expanded', 'true');
            closeBtn.focus();
        }

        function closeStack() {
            if (!overlay.classList.contains('active')) return;
            overlay.classList.remove('active');
            overlay.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('stack-open');
            fab.setAttribute('aria-expanded', 'false');
            if (placeholder.parentNode) placeholder.parentNode.insertBefore(content, placeholder);
            else sidebar.appendChild(content);
            if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
            else fab.focus();
            previousFocus = null;
        }

        SG.closeMobileStack = closeStack;
        SG.refreshMobileLabels = function () {
            const cs = SG.state.lang === 'cs';
            overlay.setAttribute('aria-label', cs ? 'Zásobník doplňků' : 'Supplement stack');
            closeBtn.setAttribute('aria-label', cs ? 'Zavřít zásobník' : 'Close stack');
        };

        function onKeydown(event) {
            if (!overlay.classList.contains('active') || event.defaultPrevented) return;
            if (['app-dialog-backdrop', 'modal-backdrop', 'settings-dialog-backdrop', 'compare-modal-overlay', 'export-modal-overlay'].some(function (id) { const el = document.getElementById(id); return el && !el.classList.contains('hidden') && !el.hidden; })) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                closeStack();
                return;
            }
            if (event.key !== 'Tab') return;
            SG.ui.trapTabFocus(inner, event);
        }

        fab.addEventListener('click', function () {
            overlay.classList.contains('active') ? closeStack() : openStack();
        });
        closeBtn.addEventListener('click', closeStack);
        overlay.addEventListener('click', function (event) {
            if (event.target === overlay) closeStack();
        });
        document.addEventListener('keydown', onKeydown);
        window.addEventListener('resize', function () {
            if (window.innerWidth >= BREAKPOINT) closeStack();
        });

        if (stackCount && badge) {
            const updateBadge = function () {
                const count = parseInt(stackCount.textContent, 10) || 0;
                badge.textContent = count > 99 ? '99+' : String(count);
                badge.style.display = count ? 'flex' : 'none';
            };
            updateBadge();
            new MutationObserver(updateBadge).observe(stackCount, { childList: true, characterData: true, subtree: true });
        }
    }

    SG.initMobileStack = initMobileStack;
    SG.initStackReturn = function () {
        const button = document.getElementById('stack-return'), sidebar = document.getElementById('stack-sidebar'), toolbar = document.getElementById('catalog-toolbar');
        if (!button || !sidebar || !toolbar) return;
        let pending = false;
        function update() {
            pending = false;
            const top = parseFloat(getComputedStyle(toolbar).top) || 0;
            toolbar.classList.toggle('is-docked', toolbar.getBoundingClientRect().top <= top + 1);
            button.hidden = window.innerWidth < 1024 || sidebar.getBoundingClientRect().bottom > top + 100 || window.scrollY < 200;
        }
        function schedule() { if (!pending) { pending = true; requestAnimationFrame(update); } }
        window.addEventListener('scroll', schedule, {passive:true});
        window.addEventListener('resize', schedule);
        button.addEventListener('click', function () {
            window.scrollTo({top:0, behavior:'instant'});
            const heading = document.getElementById('ui-stack-title');
            if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
        });
        update();
    };
})();