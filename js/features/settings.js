(function () {
    const SG = window.SG = window.SG || {};
    const COPY = {
        cs: {
            open: 'Otevřít nastavení', close: 'Zavřít nastavení', eyebrow: 'SUPPLEMENT GUIDE',
            title: 'Nastavení', description: 'Vzhled, zobrazení a instalace aplikace.',
            theme: 'Vzhled', themeHelp: 'Vyber si světlý, tmavý nebo systémový režim.',
            system: 'Systém', light: 'Světlý', dark: 'Tmavý',
            density: 'Rozložení', densityHelp: 'Zvol si více prostoru nebo kompaktnější zobrazení.',
            comfortable: 'Pohodlné', compact: 'Kompaktní',
            font: 'Velikost textu', fontHelp: 'Uprav čitelnost textu v celé aplikaci.',
            normal: 'Standardní', large: 'Větší',
            privacy: 'Místní úložiště', local: 'Nastavení se ukládá pouze v tomto prohlížeči.',
            reset: 'Obnovit výchozí nastavení', resetDone: 'Vzhled byl obnoven na výchozí nastavení.',
            themeLabel: 'Barevný režim', densityLabel: 'Hustota rozhraní', fontLabel: 'Velikost textu'
        },
        en: {
            open: 'Open settings', close: 'Close settings', eyebrow: 'SUPPLEMENT GUIDE',
            title: 'Settings', description: 'Appearance, display and app installation.',
            theme: 'Appearance', themeHelp: 'Choose light, dark or follow your system.',
            system: 'System', light: 'Light', dark: 'Dark',
            density: 'Layout density', densityHelp: 'Choose a roomier or more compact layout.',
            comfortable: 'Comfortable', compact: 'Compact',
            font: 'Text size', fontHelp: 'Adjust text size across the application.',
            normal: 'Standard', large: 'Larger',
            privacy: 'Local storage', local: 'Preferences are stored only in this browser.',
            reset: 'Restore default settings', resetDone: 'Appearance settings were restored.',
            themeLabel: 'Color theme', densityLabel: 'Layout density', fontLabel: 'Text size'
        }
    };

    let previousFocus = null;
    let initialized = false;

    function copy() {
        return COPY[SG.state && SG.state.lang === 'en' ? 'en' : 'cs'];
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) (element.querySelector('.sg-option-label') || element).textContent = value;
    }

    function refresh() {
        const t = copy();
        setText('settings-eyebrow', t.eyebrow);
        setText('settings-title', t.title);
        setText('settings-description', t.description);
        setText('settings-theme-label', t.theme);
        setText('settings-theme-help', t.themeHelp);
        setText('settings-density-label', t.density);
        setText('settings-density-help', t.densityHelp);
        setText('settings-font-label', t.font);
        setText('settings-font-help', t.fontHelp);
        setText('settings-local-label', t.privacy);
        setText('settings-local-note', t.local);
        setText('settings-reset', t.reset);
        const cs = SG.state.lang === 'cs';
        setText('settings-data-title', cs ? 'Data a zálohy' : 'Data and backups');
        setText('settings-data-help', cs ? 'Záloha plánu, historie, profilů a nastavení. Soubor není šifrovaný.' : 'Back up your plan, history, profiles and preferences. The file is not encrypted.');
        setText('settings-backup', cs ? 'Stáhnout zálohu' : 'Download backup');
        setText('settings-restore', cs ? 'Obnovit zálohu' : 'Restore backup');
        const available = !SG.safeStorage.recoveryNeeded && SG.safeStorage.set('sg-storage-probe', '1');
        if (available) SG.safeStorage.remove('sg-storage-probe');
        setText('settings-data-status', available ? (cs ? 'Místní úložiště dostupné' : 'Local storage available') : (cs ? 'Úložiště nedostupné. Stáhni zálohu.' : 'Storage unavailable. Download a backup.'));
        setText('settings-version', 'V' + (SG.constants && SG.constants.VERSION || '5.0.5'));

        const settingsButton = document.getElementById('settings-toggle');
        if (settingsButton) {
            settingsButton.setAttribute('aria-label', t.open);
            settingsButton.title = t.open;
        }
        const closeButton = document.getElementById('settings-close');
        if (closeButton) {
            closeButton.setAttribute('aria-label', t.close);
            closeButton.title = t.close;
        }

        const backdrop = document.getElementById('settings-dialog-backdrop');
        if (!backdrop) return;
        backdrop.querySelectorAll('[data-theme-mode]').forEach(function (button) {
            const mode = button.dataset.themeMode;
            (button.querySelector('.sg-option-label') || button).textContent = t[mode] || mode;
            button.setAttribute('aria-pressed', String(SG.state.themeMode === mode));
        });
        backdrop.querySelectorAll('[data-ui-density]').forEach(function (button) {
            const density = button.dataset.uiDensity;
            (button.querySelector('.sg-option-label') || button).textContent = t[density] || density;
            button.setAttribute('aria-pressed', String((SG.state.density || 'comfortable') === density));
        });
        backdrop.querySelectorAll('[data-font-scale]').forEach(function (button) {
            const scale = button.dataset.fontScale;
            (button.querySelector('.sg-option-label') || button).textContent = t[scale] || scale;
            button.setAttribute('aria-pressed', String((SG.state.fontScale || 'normal') === scale));
        });
        const themeGroup = backdrop.querySelector('[data-theme-mode]')?.parentElement;
        const densityGroup = backdrop.querySelector('[data-ui-density]')?.parentElement;
        const fontGroup = backdrop.querySelector('[data-font-scale]')?.parentElement;
        if (themeGroup) themeGroup.setAttribute('aria-label', t.themeLabel);
        if (densityGroup) densityGroup.setAttribute('aria-label', t.densityLabel);
        if (fontGroup) fontGroup.setAttribute('aria-label', t.fontLabel);
    }

    function getFocusable(container) {
        return Array.from(container.querySelectorAll('button:not([disabled]), summary, a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
            .filter(function (element) {
                return element.getClientRects().length > 0 && !element.closest('[hidden]');
            });
    }

    function open() {
        const backdrop = document.getElementById('settings-dialog-backdrop');
        const dialog = document.getElementById('settings-dialog');
        const button = document.getElementById('settings-toggle');
        if (!backdrop || !dialog || !backdrop.hidden) return;
        previousFocus = document.activeElement;
        refresh();
        if (SG.pwa && SG.pwa.refreshUI) SG.pwa.refreshUI();
        backdrop.hidden = false;
        backdrop.setAttribute('aria-hidden', 'false');
        document.body.classList.add('settings-open');
        if (button) button.setAttribute('aria-expanded', 'true');
        requestAnimationFrame(function () {
            backdrop.classList.add('is-open');
            const focusable = getFocusable(dialog);
            if (focusable[0]) focusable[0].focus({ preventScroll: true });
            else dialog.focus({ preventScroll: true });
        });
    }

    function close() {
        const backdrop = document.getElementById('settings-dialog-backdrop');
        const button = document.getElementById('settings-toggle');
        if (!backdrop || backdrop.hidden) return;
        backdrop.classList.remove('is-open');
        backdrop.hidden = true;
        backdrop.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('settings-open');
        if (button) button.setAttribute('aria-expanded', 'false');
        const target = previousFocus;
        previousFocus = null;
        if (target && target.isConnected && typeof target.focus === 'function') {
            target.focus({ preventScroll: true });
        }
    }

    function setOption(key, value) {
        const allowed = {
            themeMode: ['system', 'light', 'dark'],
            density: ['comfortable', 'compact'],
            fontScale: ['normal', 'large']
        };
        if (!allowed[key] || !allowed[key].includes(value)) return;
        SG.state[key] = value;
        if (key === 'themeMode' && SG.setThemeMode) {
            SG.setThemeMode(value);
        } else {
            SG.saveState();
            if (SG.applyTheme) SG.applyTheme(true);
        }
        refresh();
    }

    function reset() {
        SG.state.density = 'comfortable';
        SG.state.fontScale = 'normal';
        if (SG.setThemeMode) {
            SG.setThemeMode('system');
        } else {
            SG.state.themeMode = 'system';
            SG.saveState();
            if (SG.applyTheme) SG.applyTheme(true);
        }
        SG.saveState();
        refresh();
        if (SG.helpers && SG.helpers.showToast) SG.helpers.showToast(copy().resetDone);
    }

    function init() {
        if (initialized) return;
        const backdrop = document.getElementById('settings-dialog-backdrop');
        const dialog = document.getElementById('settings-dialog');
        const openButton = document.getElementById('settings-toggle');
        const closeButton = document.getElementById('settings-close');
        const resetButton = document.getElementById('settings-reset');
        if (!backdrop || !dialog || !openButton || !closeButton || !resetButton) return;
        initialized = true;

        openButton.addEventListener('click', open);
        closeButton.addEventListener('click', close);
        resetButton.addEventListener('click', reset);
        document.getElementById('settings-backup')?.addEventListener('click', () => SG.storage.exportStackJSON(true));
        document.getElementById('settings-restore')?.addEventListener('click', () => SG.storage.triggerImportJSON());
        backdrop.addEventListener('click', function (event) {
            if (event.target === backdrop) {
                close();
                return;
            }
            const themeButton = event.target.closest('button[data-theme-mode]');
            if (themeButton) {
                setOption('themeMode', themeButton.dataset.themeMode);
                return;
            }
            const densityButton = event.target.closest('button[data-ui-density]');
            if (densityButton) {
                setOption('density', densityButton.dataset.uiDensity);
                return;
            }
            const fontButton = event.target.closest('button[data-font-scale]');
            if (fontButton) setOption('fontScale', fontButton.dataset.fontScale);
        });

        document.addEventListener('keydown', function (event) {
            if (backdrop.hidden || event.defaultPrevented) return;
            const confirmation = document.getElementById('app-dialog-backdrop');
            if (confirmation && confirmation.getAttribute('aria-hidden') === 'false') return;
            if (event.key === 'Escape') {
                event.preventDefault();
                close();
                return;
            }
            if (event.key !== 'Tab') return;
            const focusable = getFocusable(dialog);
            if (!focusable.length) {
                event.preventDefault();
                dialog.focus();
                return;
            }
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });
        refresh();
    }

    SG.initSettings = init;
    SG.settings = { open: open, close: close, refresh: refresh, setOption: setOption, reset: reset };
})();
