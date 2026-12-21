(function () {
    const SG = window.SG = window.SG || {};

    SG.constants = {
        VERSION: '4.6.4',
        STATE_KEY: 'supplementGuideStateV43',
        ROUTINE_KEY: 'supplementGuideRoutineV1',
        LEGACY_STATE_KEYS: ['supplementGuideStateV42', 'supplementGuideStateV4', 'supplementGuideStateV41', 'supplementGuideState'],
        SAVED_KEY: 'supplement_saved_stacks_v43',
        LEGACY_SAVED_KEYS: ['supplement_saved_stacks_v42', 'supplement_saved_stacks_v4', 'supplement_saved_stacks_v3', 'supplement_saved_stacks_v2']
    };

    SG.safeStorage = {
        get(key) {
            try { return window.localStorage.getItem(key); }
            catch (error) { return null; }
        },
        set(key, value) {
            try {
                window.localStorage.setItem(key, String(value));
                return true;
            } catch (error) {
                return false;
            }
        },
        remove(key) {
            try {
                window.localStorage.removeItem(key);
                return true;
            } catch (error) {
                return false;
            }
        }
    };

    const savedThemeMode = SG.safeStorage.get('themeMode');
    const savedDarkMode = SG.safeStorage.get('darkMode');
    const prefersDarkMode = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const initialThemeMode = ['system', 'light', 'dark'].includes(savedThemeMode)
        ? savedThemeMode
        : (savedDarkMode === null ? 'system' : (savedDarkMode === 'true' ? 'dark' : 'light'));

    const browserLanguage = window.navigator && window.navigator.language;
    const defaultLanguage = /^cs(?:-|$)/i.test(browserLanguage || '') ? 'cs' : 'en';

    SG.state = { catalogView: 'ingredients', brandFilter: 'all', stack: [], productStack: [],
        search: '',
        category: 'All',
        sort: 'recommended',
        themeMode: initialThemeMode,
        darkMode: initialThemeMode === 'system' ? prefersDarkMode : initialThemeMode === 'dark',
        density: 'comfortable',
        fontScale: 'normal',
        catalogLayout: 'grid',
        lang: defaultLanguage,
        savedStacks: Object.create(null),
        compareList: [],
        routine: { version: 1, entries: Object.create(null), logs: Object.create(null) }
    };

    SG.dom = {};
    SG.currentModalId = null;
    SG.exportModalEl = null;
    SG.dialogResolver = null;
    SG.mobileOverlay = null;
    SG.mobileInitialized = false;
    SG.eventsBound = false;
    SG.storageWarningShown = false;

    SG.cacheDom = function cacheDom() {
        SG.dom.grid = document.getElementById('catalog-grid');
        SG.dom.productGrid = document.getElementById('product-grid');
        SG.dom.modal = document.getElementById('modal-backdrop');
        SG.dom.compareBar = document.getElementById('compare-bar');
        SG.dom.searchInput = document.getElementById('search-input');
        SG.dom.sortSelect = document.getElementById('sort-select');
    };

    SG.hydrateState = function hydrateState() {
        const keys = [SG.constants.STATE_KEY].concat(SG.constants.LEGACY_STATE_KEYS);
        let raw = null;
        for (const key of keys) {
            raw = SG.safeStorage.get(key);
            if (raw) break;
        }

        if (raw && raw.length <= 512 * 1024) {
            try {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    ['stack','productStack','sort','darkMode','lang','savedStacks','compareList','catalogView','brandFilter','themeMode','density','fontScale','catalogLayout'].forEach(function (key) {
                        if (Object.prototype.hasOwnProperty.call(parsed, key)) SG.state[key] = parsed[key];
                    });
                    // Read an embedded routine as a migration fallback from early 4.6.0 builds.
                    if (Object.prototype.hasOwnProperty.call(parsed, 'routine')) SG.state.routine = parsed.routine;
                    if (!Object.prototype.hasOwnProperty.call(parsed, 'themeMode') && typeof parsed.darkMode === 'boolean') {
                        SG.state.themeMode = parsed.darkMode ? 'dark' : 'light';
                    }
                }
            } catch (error) {
                console.warn('Supplement Guide state could not be restored.', error);
            }
        }

        // Keep routine data in its own local key so older app versions cannot overwrite it.
        const routineRaw = SG.safeStorage.get(SG.constants.ROUTINE_KEY);
        if (routineRaw && routineRaw.length <= 256 * 1024) {
            try {
                const routine = JSON.parse(routineRaw);
                if (routine && typeof routine === 'object' && !Array.isArray(routine)) SG.state.routine = routine;
            } catch (error) {
                console.warn('Supplement Guide routine could not be restored.', error);
            }
        }
    };

    SG.sanitizeState = function sanitizeState() {
        const validIds = new Set((window.supplements || []).map(function (item) {
            return Number(item.id);
        }).filter(Number.isSafeInteger));

        function cleanIds(value, limit) {
            const seen = new Set();
            const result = [];
            (Array.isArray(value) ? value : []).forEach(function (raw) {
                const id = Number(raw);
                if (!Number.isSafeInteger(id) || !validIds.has(id) || seen.has(id)) return;
                seen.add(id);
                result.push(id);
            });
            return result.slice(0, limit);
        }

        SG.state.stack = cleanIds(SG.state.stack, validIds.size);
        SG.state.productStack = SG.products ? SG.products.normalizeProductStack(SG.state.productStack) : [];
        SG.state.routine = SG.routine ? SG.routine.normalizeState(SG.state.routine) : { version: 1, entries: Object.create(null), logs: Object.create(null) };
        SG.state.compareList = cleanIds(SG.state.compareList, 3);

        const saved = SG.state.savedStacks;
        SG.state.savedStacks = Object.create(null);
        if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
            Object.keys(saved).slice(0, 50).forEach(function (name) {
                if (['__proto__', 'prototype', 'constructor'].includes(name.toLowerCase())) return;
                const entry = saved[name];
                if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return;
                const stack = cleanIds(entry.stack, validIds.size);
                const productStack = SG.products ? SG.products.normalizeProductStack(entry.productStack) : [];
                if (!stack.length && !productStack.length) return;
                SG.state.savedStacks[name.slice(0, 48)] = {
                    stack: stack,
                    productStack: productStack,
                    date: typeof entry.date === 'string' ? entry.date : ''
                };
            });
        }

        SG.state.lang = ['cs', 'en'].includes(SG.state.lang) ? SG.state.lang : defaultLanguage;
        SG.state.themeMode = ['system', 'light', 'dark'].includes(SG.state.themeMode)
            ? SG.state.themeMode
            : (SG.state.darkMode === true ? 'dark' : 'system');
        SG.state.darkMode = SG.state.themeMode === 'system'
            ? prefersDarkMode
            : SG.state.themeMode === 'dark';
        SG.state.density = ['comfortable', 'compact'].includes(SG.state.density) ? SG.state.density : 'comfortable';
        SG.state.fontScale = ['normal', 'large'].includes(SG.state.fontScale) ? SG.state.fontScale : 'normal';
        SG.state.catalogLayout = ['grid', 'list'].includes(SG.state.catalogLayout) ? SG.state.catalogLayout : 'grid';
        SG.state.search = '';
        SG.state.category = 'All';
        SG.state.sort = ['recommended','az'].includes(SG.state.sort) ? SG.state.sort : 'recommended';
        SG.state.catalogView = SG.state.catalogView === 'products' ? 'products' : 'ingredients';
        SG.state.brandFilter = ['all','gymbeam','vilgain'].includes(SG.state.brandFilter) ? SG.state.brandFilter : 'all';
        SG.saveState();
    };

    SG.saveState = function saveState() {
        const persisted = Object.assign({}, SG.state);
        delete persisted.search;
        delete persisted.category;
        delete persisted.routine;
        const stateSaved = SG.safeStorage.set(SG.constants.STATE_KEY, JSON.stringify(persisted));
        const routineSaved = SG.safeStorage.set(SG.constants.ROUTINE_KEY, JSON.stringify(SG.state.routine || { version: 1, entries: {}, logs: {} }));
        const saved = stateSaved && routineSaved;
        if (saved) SG.constants.LEGACY_STATE_KEYS.forEach(function (key) { SG.safeStorage.remove(key); });
        if (!saved && !SG.storageWarningShown && SG.helpers && SG.helpers.showToast) {
            SG.storageWarningShown = true;
            const message = SG.state.lang === 'cs'
                ? 'Prohlížeč nedovolil uložit změny. Exportuj si zálohu.'
                : 'Browser storage is unavailable. Export a backup to keep your changes.';
            SG.helpers.showToast(message, 'warn');
        }
        return saved;
    };

    SG.syncUI = function syncUI() {
        SG.saveState();
        if (SG.renderCatalog) SG.renderCatalog();
        if (SG.analyze) SG.analyze();
        if (SG.renderCompareBar) SG.renderCompareBar();
        if (SG.renderSavedStacks) SG.renderSavedStacks();
    };

    SG.init = function init() {
        SG.cacheDom();
        SG.hydrateState();
        SG.sanitizeState();
        if (SG.storage && SG.storage.loadSharedStack) SG.storage.loadSharedStack();
        if (SG.applyTheme) SG.applyTheme(false);
        if (SG.initSavedStacks) SG.initSavedStacks();
        if (SG.updateLanguageUI) SG.updateLanguageUI();
        if (SG.setupEvents) SG.setupEvents();
        if (SG.initSettings) SG.initSettings();
        if (SG.routine && SG.routine.init) SG.routine.init();
        if (SG.renderCatalog) SG.renderCatalog();
        if (SG.analyze) SG.analyze();
        if (SG.renderCompareBar) SG.renderCompareBar();
        if (SG.initMobileStack) SG.initMobileStack();
        if (SG.initStackReturn) SG.initStackReturn();
    };
})();