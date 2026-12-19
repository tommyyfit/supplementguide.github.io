(function () {
    const SG = window.SG = window.SG || {};

    function persistSavedStacks() {
        return SG.safeStorage.set(SG.constants.SAVED_KEY, JSON.stringify(SG.state.savedStacks));
    }

    function cleanupSavedStacks() {
        const valid = new Set((window.supplements || []).map(function (item) { return Number(item.id); }));
        Object.keys(SG.state.savedStacks || {}).forEach(function (name) {
            const entry = SG.state.savedStacks[name];
            if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
                delete SG.state.savedStacks[name];
                return;
            }
            entry.stack = Array.from(new Set((Array.isArray(entry.stack) ? entry.stack : []).map(Number).filter(function (id) {
                return Number.isSafeInteger(id) && valid.has(id);
            })));
            entry.productStack = SG.products.normalizeProductStack(entry.productStack);
            if (!entry.stack.length && !entry.productStack.length) {
                delete SG.state.savedStacks[name];
                return;
            }
            const weight = Number(entry.weight);
            entry.weight = Number.isFinite(weight) ? SG.helpers.clamp(weight, 35, 250) : 80;
            entry.gender = entry.gender === 'female' ? 'female' : 'male';
            entry.date = typeof entry.date === 'string' ? entry.date : '';
        });
        persistSavedStacks();
    }

    function initSavedStacks() {
        const fallback = SG.state.savedStacks;
        try {
            const keys = [SG.constants.SAVED_KEY].concat(SG.constants.LEGACY_SAVED_KEYS);
            const raw = keys.map(function (key) { return SG.safeStorage.get(key); }).find(Boolean);
            if (raw && raw.length > 256 * 1024) throw new Error('Saved profiles exceed the storage limit.');
            const parsed = raw ? JSON.parse(raw) : fallback;
            const safe = Object.create(null);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                Object.keys(parsed).slice(0, 50).forEach(function (name) {
                    if (['__proto__', 'prototype', 'constructor'].includes(name.toLowerCase())) return;
                    safe[name.slice(0, 48)] = parsed[name];
                });
            }
            SG.state.savedStacks = safe;
        } catch (error) {
            SG.state.savedStacks = fallback && typeof fallback === 'object' && !Array.isArray(fallback)
                ? Object.assign(Object.create(null), fallback)
                : Object.create(null);
        }
        cleanupSavedStacks();
    }

    function renderSavedStacks() {
        const area = document.getElementById('saved-profiles-area');
        const list = document.getElementById('saved-profiles-list');
        if (!area || !list) return;
        const names = Object.keys(SG.state.savedStacks || {});
        list.innerHTML = '';
        if (!names.length) {
            area.classList.add('hidden');
            return;
        }
        area.classList.remove('hidden');
        names.sort(function (a, b) {
            return ((SG.state.savedStacks[b] && SG.state.savedStacks[b].date) || '').localeCompare((SG.state.savedStacks[a] && SG.state.savedStacks[a].date) || '');
        });
        names.forEach(function (name) {
            const row = document.createElement('div');
            row.className = 'flex items-center justify-between bg-slate-100 dark:bg-[#1C1C1E] px-3 py-2 rounded-xl text-xs gap-2';
            row.innerHTML = '' +
                '<button type="button" class="flex-1 min-w-0 text-left">' +
                    '<span class="block font-bold truncate">' + SG.helpers.esc(name) + '</span>' +
                    '<span class="block text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">' + SG.helpers.formatSavedDate(SG.state.savedStacks[name] && SG.state.savedStacks[name].date) + '</span>' +
                '</button>' +
                '<button type="button" class="text-red-400 hover:text-red-600 ml-2 font-bold">✕</button>';
            const buttons = row.querySelectorAll('button');
            buttons[0].onclick = function () { loadSavedStack(name); };
            buttons[1].onclick = function () { deleteSavedStack(name); };
            list.appendChild(row);
        });
    }

    async function saveStackProfile() {
        const t = window.uiTranslations[SG.state.lang];
        if (!(SG.state.stack || []).length && !(SG.state.productStack || []).length) {
            SG.helpers.showToast(t.stackEmpty, 'warn');
            return;
        }
        let name = await SG.dialogs.showPrompt({
            title: t.promptTitle,
            message: t.saveStackPrompt,
            confirmText: t.promptConfirm,
            placeholder: t.dialogPlaceholder
        });
        if (!name || !name.trim()) return;
        name = name.trim().slice(0, 48);
        if (!name || ['__proto__', 'prototype', 'constructor'].includes(name.toLowerCase())) return;
        const exists = !!SG.state.savedStacks[name];
        if (exists) {
            const overwrite = await SG.dialogs.showConfirm({
                title: t.confirmOverwriteTitle,
                message: t.stackExists.replace('{name}', name),
                confirmText: t.dialogConfirm
            });
            if (!overwrite) return;
        }
        const previous = SG.state.savedStacks[name];
        SG.state.savedStacks[name] = {
            stack: (SG.state.stack || []).slice(),
            productStack: SG.products.normalizeProductStack(SG.state.productStack),
            weight: SG.state.weight,
            gender: SG.state.gender,
            date: new Date().toISOString()
        };
        if (!persistSavedStacks()) {
            if (previous) SG.state.savedStacks[name] = previous;
            else delete SG.state.savedStacks[name];
            SG.helpers.showToast(SG.state.lang === 'cs' ? 'Profil se nepodařilo uložit. Zkontroluj úložiště prohlížeče.' : 'Could not save this profile. Check browser storage.', 'warn');
            return;
        }
        renderSavedStacks();
        SG.helpers.showToast(exists ? t.stackOverwritten : t.stackSaved);
    }

    async function loadSavedStack(name) {
        const t = window.uiTranslations[SG.state.lang];
        const data = SG.state.savedStacks[name];
        if (!data || (!Array.isArray(data.stack) && !Array.isArray(data.productStack))) return;
        const ok = await SG.dialogs.showConfirm({
            title: t.confirmLoadTitle,
            message: t.loadConfirm.replace('{name}', name),
            confirmText: t.dialogConfirm
        });
        if (!ok) return;
        const valid = new Set((window.supplements || []).map(function (item) { return Number(item.id); }));
        SG.state.stack = Array.from(new Set((Array.isArray(data.stack) ? data.stack : []).map(Number).filter(function (id) {
            return Number.isSafeInteger(id) && valid.has(id);
        })));
        SG.state.productStack = SG.products.normalizeProductStack(data.productStack);
        const weight = Number(data.weight);
        SG.state.weight = Number.isFinite(weight) ? SG.helpers.clamp(weight, 35, 250) : SG.state.weight;
        SG.state.gender = data.gender === 'female' ? 'female' : 'male';
        SG.syncProfileInputs();
        SG.syncUI();
        SG.helpers.showToast(t.stackLoaded);
    }

    async function deleteSavedStack(name) {
        const t = window.uiTranslations[SG.state.lang];
        const ok = await SG.dialogs.showConfirm({
            title: t.confirmDeleteTitle,
            message: t.deleteConfirm.replace('{name}', name),
            confirmText: t.dialogConfirm
        });
        if (!ok) return;
        const previous = SG.state.savedStacks[name];
        delete SG.state.savedStacks[name];
        if (!persistSavedStacks()) {
            SG.state.savedStacks[name] = previous;
            SG.helpers.showToast(SG.state.lang === 'cs' ? 'Změnu se nepodařilo uložit.' : 'Could not save this change.', 'warn');
            return;
        }
        renderSavedStacks();
        SG.helpers.showToast(t.stackDeleted);
    }

    function exportStackJSON() {
        const t = window.uiTranslations[SG.state.lang];
        if (!(SG.state.stack || []).length && !(SG.state.productStack || []).length) {
            SG.helpers.showToast(t.stackEmpty, 'warn');
            return;
        }
        const payload = {
            app: 'Supplement Guide ' + SG.constants.VERSION,
            createdAt: new Date().toISOString(),
            stack: SG.state.stack,
            productStack: SG.products.normalizeProductStack(SG.state.productStack),
            weight: SG.state.weight,
            gender: SG.state.gender,
            lang: SG.state.lang
        };
        SG.helpers.downloadFile(SG.helpers.getFileName('json'), JSON.stringify(payload, null, 2), 'application/json');
        SG.helpers.showToast(t.backupReady);
    }

    function triggerImportJSON() {
        const input = document.getElementById('json-import-input');
        if (input) input.click();
    }

    async function handleImportJSON(event) {
        const file = event.target && event.target.files && event.target.files[0];
        const t = window.uiTranslations[SG.state.lang];
        if (!file) return;
        try {
            if (file.size > 256 * 1024) throw new Error('Import file is too large.');
            const text = await file.text();
            const parsed = JSON.parse(text);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || (parsed.stack != null && !Array.isArray(parsed.stack)) || (parsed.productStack != null && !Array.isArray(parsed.productStack)) || (parsed.stack || []).length > 100 || (parsed.productStack || []).length > 40) {
                throw new Error('Invalid stack backup.');
            }
            const valid = new Set((window.supplements || []).map(function (item) { return Number(item.id); }));
            const stack = Array.from(new Set((parsed.stack || []).map(Number).filter(function (id) {
                return Number.isSafeInteger(id) && valid.has(id);
            })));
            const productStack = SG.products.normalizeProductStack(parsed.productStack);
            if (!stack.length && !productStack.length) throw new Error('No valid items in backup.');
            const weight = Number(parsed.weight);
            SG.state.stack = stack;
            SG.state.productStack = productStack;
            SG.state.weight = Number.isFinite(weight) ? SG.helpers.clamp(weight, 35, 250) : SG.state.weight;
            SG.state.gender = parsed.gender === 'female' ? 'female' : 'male';
            SG.syncProfileInputs();
            SG.syncUI();
            SG.helpers.showToast(t.importReady);
        } catch (error) {
            console.warn('Supplement Guide import rejected.', error);
            SG.helpers.showToast(t.importInvalid, 'warn');
        } finally {
            if (event.target) event.target.value = '';
        }
    }

    function shareStack() {
        const t = window.uiTranslations[SG.state.lang];
        if (!(SG.state.stack || []).length && !(SG.state.productStack || []).length) {
            SG.helpers.showToast(t.stackEmpty, 'warn');
            return;
        }
        try {
            const payload = {
                stack: SG.state.stack,
                productStack: SG.products.normalizeProductStack(SG.state.productStack),
                weight: SG.state.weight,
                gender: SG.state.gender
            };
            const url = new URL(location.href);
            url.searchParams.set('stack', SG.helpers.encodeSharePayload(payload));
            SG.helpers.copyToClipboard(url.href, function () {
                SG.helpers.showToast(t.linkCopied);
            });
        } catch (error) {
            console.warn('Supplement Guide sharing failed.', error);
            SG.helpers.showToast(SG.state.lang === 'cs' ? 'Sdílení se nepodařilo' : 'Share failed', 'warn');
        }
    }

    function loadSharedStack() {
        const params = new URLSearchParams(location.search);
        const encoded = params.get('stack');
        if (!encoded) return;
        try {
            if (encoded.length > 4096) throw new Error('Shared stack URL is too long.');
            const data = SG.helpers.decodeSharePayload(encoded);
            if (!data || typeof data !== 'object' || (data.stack != null && !Array.isArray(data.stack)) || (data.productStack != null && !Array.isArray(data.productStack)) || (data.stack || []).length > 100 || (data.productStack || []).length > 40) {
                throw new Error('Invalid shared stack.');
            }
            const valid = new Set((window.supplements || []).map(function (item) { return Number(item.id); }));
            const stack = Array.from(new Set((data.stack || []).map(Number).filter(function (id) {
                return Number.isSafeInteger(id) && valid.has(id);
            })));
            const productStack = SG.products.normalizeProductStack(data.productStack);
            if (!stack.length && !productStack.length) throw new Error('Shared stack contains no valid items.');
            const weight = Number(data.weight);
            SG.state.stack = stack;
            SG.state.productStack = productStack;
            SG.state.weight = Number.isFinite(weight) ? SG.helpers.clamp(weight, 35, 250) : SG.state.weight;
            SG.state.gender = data.gender === 'female' ? 'female' : 'male';
            SG.syncProfileInputs();
            SG.saveState();

            if (location.protocol !== 'file:' && window.history && history.replaceState) {
                params.delete('stack');
                const query = params.toString();
                history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
            }
        } catch (error) {
            console.warn('Shared Supplement Guide stack was rejected.', error);
            SG.helpers.showToast(window.uiTranslations[SG.state.lang].invalidLink, 'warn');
        }
    }

    SG.initSavedStacks = initSavedStacks;
    SG.renderSavedStacks = renderSavedStacks;
    SG.storage = {
        persistSavedStacks: persistSavedStacks,
        cleanupSavedStacks: cleanupSavedStacks,
        saveStackProfile: saveStackProfile,
        loadSavedStack: loadSavedStack,
        deleteSavedStack: deleteSavedStack,
        exportStackJSON: exportStackJSON,
        triggerImportJSON: triggerImportJSON,
        handleImportJSON: handleImportJSON,
        shareStack: shareStack,
        loadSharedStack: loadSharedStack
    };
})();
