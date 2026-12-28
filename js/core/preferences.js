(function () {
    const SG = window.SG = window.SG || {};


    function resolveTheme(mode, systemPrefersDark) {
        return mode === 'dark' || (mode === 'system' && !!systemPrefersDark);
    }

    function updateThemeLabel(isDark) {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const label = SG.state.lang === 'en'
                ? (isDark ? 'Switch to light mode' : 'Switch to dark mode')
                : (isDark ? 'Přepnout na světlý režim' : 'Přepnout na tmavý režim');
            themeToggle.setAttribute('aria-label', label);
            themeToggle.title = label;
        }
    }

    function applyTheme(animate) {
        const html = document.documentElement;
        const isDark = !!SG.state.darkMode;
        html.classList.add('theme-no-transition');
        html.classList.toggle('dark', isDark);
        html.dataset.themeMode = SG.state.themeMode || (isDark ? 'dark' : 'light');
        html.dataset.uiDensity = SG.state.density || 'comfortable';
        html.dataset.fontScale = SG.state.fontScale || 'normal';
        html.dataset.catalogLayout = SG.state.catalogLayout || 'grid';
        html.style.colorScheme = isDark ? 'dark' : 'light';
        if (document.body) document.body.classList.toggle('dark', isDark);
        const sun = document.getElementById('theme-icon-sun');
        const moon = document.getElementById('theme-icon-moon');
        if (sun) sun.classList.toggle('hidden', isDark);
        if (moon) moon.classList.toggle('hidden', !isDark);
        updateThemeLabel(isDark);
        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) themeMeta.setAttribute('content', isDark ? '#182726' : '#08735e');
        requestAnimationFrame(function () { requestAnimationFrame(function () { html.classList.remove('theme-no-transition'); }); });
        if (SG.settings && SG.settings.refresh) SG.settings.refresh();
    }

    function setThemeMode(mode) {
        if (!['system', 'light', 'dark'].includes(mode)) return false;
        SG.state.themeMode = mode;
        SG.state.darkMode = resolveTheme(mode, !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches));
        SG.safeStorage.set('themeMode', mode);
        SG.safeStorage.set('darkMode', String(SG.state.darkMode));
        SG.saveState();
        applyTheme(true);
        return true;
    }

    function toggleDarkMode() {
        setThemeMode(SG.state.darkMode ? 'light' : 'dark');
    }

    const systemTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    if (systemTheme) {
        const handleSystemThemeChange = function (event) {
            if (SG.state.themeMode !== 'system') return;
            SG.state.darkMode = !!event.matches;
            applyTheme(true);
        };
        if (systemTheme.addEventListener) systemTheme.addEventListener('change', handleSystemThemeChange);
        else if (systemTheme.addListener) systemTheme.addListener(handleSystemThemeChange);
    }

    function updateLanguageUI() {
        const t = window.uiTranslations && window.uiTranslations[SG.state.lang];
        if (!t) return;
        document.documentElement.lang = SG.state.lang;
        updateThemeLabel(SG.state.darkMode);

        function setText(id, value) {
            const element = document.getElementById(id);
            if (element && value != null) element.innerText = value;
        }

        const cs = SG.state.lang === 'cs';
        setText('stack-hint', cs ? 'Vyber produkt v katalogu a přidej ho do plánu.' : 'Choose a product from the catalogue and add it to your plan.');
        setText('fab-label', t.stackTitle);
        setText('routine-day', cs ? 'Dnes' : 'Today');
        setText('footer-product-directory', cs ? 'Seznam produktů' : 'Product directory');
        setText('static-product-directory', cs ? 'Statický rejstřík (bez JavaScriptu)' : 'Static directory (no JavaScript)');
        setText('privacy-link', cs ? 'Soukromí a podmínky' : 'Privacy and terms');
        setText('skip-link', cs ? 'Přeskočit na katalog' : 'Skip to catalogue');
        setText('product-scope', cs ? 'Údaje výrobců a rozsah katalogu' : 'Manufacturer data and catalogue scope');
        document.querySelector('button[data-catalog-layout="grid"]').title = t.gridView;
        document.querySelector('button[data-catalog-layout="list"]').title = t.listView;
        const labels = {'header-subtitle':['Katalog a osobní plán','Catalogue & personal plan'],'stack-return-label':['Můj plán','My plan'],'detail-benefits-label':['Přínosy','Benefits'],'detail-usage-label':['Užívání','Usage'],'detail-dose-label':['Dávkování','Dosage'],'detail-timing-label':['Časování','Timing'],'detail-pairings-label':['Kombinace','Pairings'],'detail-conflicts-label':['Interakce','Interactions'],'detail-sources-label':['Zdroje a studie','Sources and studies'],'footer-disclaimer':['Nenahrazuje lékařskou péči. Ověř aktuální etiketu a poraď se s odborníkem.','Not a substitute for medical care. Check current labels and consult a qualified professional.'],'product-catalog-disclaimer':['Nezávislý projekt, bez spojení s výrobci.','Independent project, not affiliated with manufacturers.']};
        Object.keys(labels).forEach(id => setText(id, labels[id][cs ? 0 : 1]));
        const controls = {'clear-stack':['Vymazat celý stack','Clear stack'],'compare-bar':['Porovnání','Comparison'],'lang-toggle':['Jazyk','Language'],'home-top':['Přejít nahoru','Back to top'],'updates-toggle':['Historie verzí','Release notes'],'mobile-stack-fab':['Otevřít můj stack','Open my stack'],'m-close-btn':['Zavřít detail','Close details'],'stack-return':['Přejít na můj stack','Go to my stack'],'catalog-grid':['Knihovna ingrediencí','Ingredient library'],'product-grid':['Knihovna produktů','Product library'],'sort-select':['Seřadit záznamy','Sort entries']};
        Object.keys(controls).forEach(id => { const el = document.getElementById(id); if (el) { el.setAttribute('aria-label', controls[id][cs ? 0 : 1]); if (el.tagName === 'BUTTON') el.title = controls[id][cs ? 0 : 1]; } });
        document.querySelectorAll('#lang-toggle button').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.language === SG.state.lang));
        });
        const home = document.getElementById('home-top');
        home.removeAttribute('aria-label');
        home.title = cs ? 'Přejít nahoru' : 'Back to top';
        document.getElementById('mobile-stack-fab').setAttribute('aria-label', t.stackTitle);
        setText('ui-stack-title', t.stackTitle);
        setText('ui-empty', t.emptyStack);
        setText('ui-user-label', t.userLabel);
        setText('ui-active-label', t.activeLabel);
        setText('btn-txt-save', t.save);
        setText('btn-txt-export', t.export);
        setText('btn-txt-copy', t.copy);
        setText('btn-txt-share', t.share);
        setText('btn-txt-backup', t.backup);
        setText('btn-txt-import', t.import);
        setText('footer-byline', t.byline);
        const ui502 = {
            'footer-purpose':['Přehledný katalog. Vlastní plán. Tvoje data zůstávají u tebe.','A clear catalogue. Your own plan. Your data stays with you.'],
            'footer-nav-title':['Aplikace','App'], 'footer-top-label':['Zpět nahoru','Back to top'],
            'footer-settings-label':['Nastavení','Settings'], 'footer-updates-label':['Historie verzí','Release notes'],
            'footer-local-badge':['Místní úložiště','Local-first'], 'footer-trust-title':['Informace a soukromí','Information & privacy'],
            'product-filter-title':['Filtry','Filters'], 'product-form-label':['Forma podle záznamu','Recorded form'], 'product-type-label':['Typ produktu','Product type'],
            'product-source-label':['Stav údajů','Data status'], 'product-plan-label':['Můj plán','My plan'],
            'catalog-reset-label':['Vymazat filtry','Clear filters'], 'catalog-index-heading':['Rejstřík produktů','Product index']
        };
        for (const [id, pair] of Object.entries(ui502)) setText(id,pair[cs ? 0 : 1]);
        const advancedOptions = {
            'product-form-filter':[['Všechny','All'],['Kapsle','Capsules'],['Tablety','Tablets'],['Prášek','Powder'],['Sprej / pumpička','Spray / pump'],['Tekutina / kapky','Liquid / drops'],['Více forem','Multiple forms'],['Neurčeno','Not established']],
            'product-type-filter':[['Všechny','All'],['Doplňky stravy','Food supplements'],['Potraviny','Foods'],['Neurčeno','Unresolved']],
            'product-source-filter':[['Všechny','All'],['Varianta doložena','Variant documented'],['Nutno ověřit variantu','Variant pending'],['Rozpor v údajích','Source conflict']],
            'product-plan-filter':[['Všechny','All'],['V mém plánu','In my plan'],['Mimo můj plán','Not in my plan']]
        };
        for (const [id, pairs] of Object.entries(advancedOptions)) {
            const select = document.getElementById(id);
            if (select?.options) pairs.forEach((pair,index) => { if (select.options[index]) select.options[index].text = pair[cs ? 0 : 1]; });
        }
        [['exportStackJSON', t.backupHint], ['triggerImportJSON', t.importHint]].forEach(([action, hint]) => {
            const button = document.querySelector('button[data-action="' + action + '"]');
            if (button) button.title = hint;
        });
        setText('ui-preset-title', t.presetTitle);
        setText('ui-modal-footer-note', t.modalFooterNote);
        setText('ui-saved-profiles-title', t.savedProfilesTitle);
        setText('ui-insights-title', t.insightsTitle);
        setText('dialog-kicker', 'Supplement Guide');
        setText('dialog-cancel', t.dialogCancel);
        setText('dialog-confirm', t.dialogConfirm);
        setText('ui-warning-title', t.warningTitle);

        const harmonogramEl = document.getElementById('ui-harmonogram');
        if (harmonogramEl) {
            harmonogramEl.innerHTML = '<span class="w-1 h-1 bg-brand-500 rounded-full"></span> ' + SG.helpers.esc(t.harmonogram);
        }

        setText('ui-morning', t.morning);
        setText('ui-pre', t.preWorkout);
        setText('ui-intra', t.intraWorkout);
        setText('ui-post', t.postWorkout);
        setText('ui-evening', t.evening);
        setText('ui-anytime', t.anytime);
        setText('library-view-ingredients', t.viewIngredients);
        setText('library-view-products', t.viewProducts);
        setText('ui-brand-all', t.brandAll);
        setText('product-catalog-summary', t.productCatalogNote);
        setText('product-catalog-count-label', t.libraryProducts);
        setText('library-eyebrow', t.libraryEyebrow);
        setText('library-title', t.libraryTitle);
        setText('library-description', t.libraryDescription);
        setText('library-ingredients-label', t.libraryIngredients);
        setText('library-products-label', t.libraryProducts);
        setText('library-brands-label', t.libraryBrands);
        setText('quick-start-hint', t.quickStartHint);
        setText('catalog-review-note', SG.state.lang === 'cs' ? 'Osobní evidence doplňků, nikoli zdravotní doporučení.' : 'Personal supplement tracking, not medical advice.');
        setText('ui-layout-grid', t.gridView);
        setText('ui-layout-list', t.listView);
        const setGroupLabel = function (id, value) {
            const element = document.getElementById(id);
            if (element && value) element.setAttribute('aria-label', value);
        };
        setGroupLabel('library-stats', t.libraryStatsLabel);
        setGroupLabel('catalog-view-switch', t.catalogViewLabel);
        setGroupLabel('brand-filters', t.brandFilterLabel);
        setGroupLabel('category-filters', t.categoryFilterLabel);
        setGroupLabel('catalog-layout-switch', t.catalogLayoutLabel);

        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.placeholder = cs ? 'Hledat název, značku nebo složku' : 'Search by name, brand or ingredient';
            searchInput.setAttribute('aria-label', cs ? 'Hledat produkty podle názvu, značky nebo složky' : 'Search products by name, brand or ingredient');
        }
        setGroupLabel('product-search-suggestions', cs ? 'Návrhy produktů' : 'Product suggestions');
        const searchClear = document.getElementById('search-clear');
        if (searchClear) { searchClear.setAttribute('aria-label', t.clearSearch || 'Clear search'); searchClear.title = t.clearSearch || 'Clear search'; }

        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            const options = sortSelect.options;
            if (options[0]) options[0].text = cs ? 'Kategorie (výchozí)' : 'Category (default)';
            if (options[1]) options[1].text = t.sortAZ;
            if (options[2]) options[2].text = 'Z–A';
            if (options[3]) options[3].text = cs ? 'Značka' : 'Brand';
            if (options[4]) options[4].text = cs ? 'Naposledy zkontrolováno' : 'Last checked';
            sortSelect.value = SG.state.sort;
        }

        const presetMap = {
            'preset-btn-sleep': t.presetSleep,
            'preset-btn-strength': t.presetStrength,
            'preset-btn-energy': t.presetEnergy,
            'preset-btn-focus': t.presetFocus,
            'preset-btn-health': t.presetHealth
        };
        Object.keys(presetMap).forEach(function (id) {
            setText(id, presetMap[id]);
        });

        document.querySelectorAll('.filter-btn').forEach(function (btn) {
            const key = btn.dataset.cat;
            if (!key || !t.cats[key] || btn.closest('#category-filters')) return;
            btn.innerText = t.cats[key];
        });
        if (SG.settings && SG.settings.refresh) SG.settings.refresh();
        if (SG.pwa && SG.pwa.refreshUI) SG.pwa.refreshUI();
        if (SG.refreshMobileLabels) SG.refreshMobileLabels();
    }

    function setLanguage(lang) {
        if (!['cs', 'en'].includes(lang) || lang === SG.state.lang) return;
        SG.state.lang = lang;
        updateLanguageUI();
        SG.syncUI();
        document.dispatchEvent(new CustomEvent('languagechange', { detail: lang }));
    }

    SG.resolveTheme = resolveTheme;
    SG.applyTheme = applyTheme;
    SG.setThemeMode = setThemeMode;
    SG.toggleDarkMode = toggleDarkMode;
    SG.updateLanguageUI = updateLanguageUI;
    SG.setLanguage = setLanguage;
})();
