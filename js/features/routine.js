(function () {
    const SG = window.SG = window.SG || {};

    const MANUAL_SLOTS = ['morning', 'pre', 'intra', 'post', 'evening', 'anytime'];
    const SLOT_ORDER = MANUAL_SLOTS.concat('unassigned');
    const SLOT_META = {
        morning: { icon: 'sun', titleKey: 'morning' },
        pre: { icon: 'bolt', titleKey: 'preWorkout' },
        intra: { icon: 'drop', titleKey: 'intraWorkout' },
        post: { icon: 'strength', titleKey: 'postWorkout' },
        evening: { icon: 'moon', titleKey: 'evening' },
        anytime: { icon: 'clock', titleKey: 'anytime' },
        unassigned: { icon: 'clock', titleKey: 'routineUnassigned' }
    };
    const VALID_SLOTS = new Set(['auto'].concat(MANUAL_SLOTS));
    const MAX_LOG_DAYS = 30;
    const MAX_ROUTINE_ITEMS = 120;
    let initialized = false;
    let lastRenderedDate = null;

    function localDateKey(date) {
        const value = date instanceof Date ? date : new Date(date || Date.now());
        if (!Number.isFinite(value.getTime())) return '';
        const year = value.getFullYear();
        const month = String(value.getMonth() + 1).padStart(2, '0');
        const day = String(value.getDate()).padStart(2, '0');
        return year + '-' + month + '-' + day;
    }

    function isDateKey(value) {
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
        const parts = value.split('-').map(Number);
        const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
        return date.getUTCFullYear() === parts[0] && date.getUTCMonth() === parts[1] - 1 && date.getUTCDate() === parts[2];
    }

    function validItemKeys() {
        const keys = new Set();
        (window.supplements || []).forEach(function (item) {
            const id = Number(item && item.id);
            if (Number.isSafeInteger(id) && id > 0) keys.add('i:' + id);
        });
        (window.supplementProducts || []).forEach(function (product) {
            const id = String(product && product.id || '');
            if (/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)) keys.add('p:' + id);
        });
        return keys;
    }

    function normalizeKeyList(value, validKeys) {
        const seen = new Set();
        const result = [];
        (Array.isArray(value) ? value : []).slice(0, MAX_ROUTINE_ITEMS).forEach(function (raw) {
            if (typeof raw !== 'string') return;
            const key = raw;
            if (!validKeys.has(key) || seen.has(key)) return;
            seen.add(key);
            result.push(key);
        });
        return result;
    }

    function normalizeState(input) {
        const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
        const validKeys = validItemKeys();
        const entries = Object.create(null);
        const rawEntries = source.entries && typeof source.entries === 'object' && !Array.isArray(source.entries) ? source.entries : {};
        Object.keys(rawEntries).slice(0, MAX_ROUTINE_ITEMS).forEach(function (key) {
            if (!validKeys.has(key)) return;
            const raw = rawEntries[key];
            const slot = typeof raw === 'string' ? raw : raw && raw.slot;
            if (typeof slot !== 'string' || !VALID_SLOTS.has(slot) || slot === 'auto') return;
            entries[key] = { slot: slot };
        });

        const logs = Object.create(null);
        const rawLogs = source.logs && typeof source.logs === 'object' && !Array.isArray(source.logs) ? source.logs : {};
        Object.keys(rawLogs).filter(isDateKey).sort().slice(-MAX_LOG_DAYS).forEach(function (date) {
            const raw = rawLogs[date];
            if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
            const planned = normalizeKeyList(raw.planned, validKeys);
            const plannedSet = new Set(planned);
            const completed = normalizeKeyList(raw.completed, validKeys).filter(function (key) { return plannedSet.has(key); });
            logs[date] = { planned: planned, completed: completed };
        });

        return { version: 1, entries: entries, logs: logs };
    }

    function getPlanItems() {
        const lang = SG.state.lang === 'en' ? 'en' : 'cs';
        const ingredients = SG.helpers && SG.helpers.getStackItems ? SG.helpers.getStackItems() : [];
        const products = SG.products && SG.products.getSelectedProducts ? SG.products.getSelectedProducts() : [];
        const result = [];

        ingredients.forEach(function (item) {
            const id = Number(item.id);
            const key = 'i:' + id;
            const name = (item.name && (item.name[lang] || item.name.cs)) || '';
            const reviewed = item.reviewStatus === 'reviewed';
            result.push({
                key: key,
                type: 'ingredient',
                id: id,
                name: name,
                icon: 'pill',
                detail: reviewed
                    ? (SG.helpers.getDosage ? SG.helpers.getDosage(item, lang) : (item.dosage || ''))
                    : (lang === 'cs' ? 'Ověřit aktuální etiketu' : 'Check the current label'),
                defaultSlot: reviewed && SG.helpers.inferTimingSlot ? SG.helpers.inferTimingSlot(item) : 'unassigned',
                defaultLabel: reviewed ? (lang === 'cs' ? 'Dle katalogu' : 'Catalogue default') : (lang === 'cs' ? 'Neurčeno' : 'Unassigned'),
                category: item.category || ''
            });
        });

        products.forEach(function (selection) {
            const product = selection.product;
            if (!product) return;
            const brand = (window.supplementBrands || []).find(function (entry) { return entry.id === product.brandId; });
            const name = (product.name && (product.name[lang] || product.name.cs)) || '';
            const variant = product.variant && (product.variant[lang] || product.variant.cs) || '';
            const servingValue = product.manufacturerServing && product.manufacturerServing.text;
            const serving = servingValue && typeof servingValue === 'object' ? (servingValue[lang] || servingValue.cs || '') : (servingValue || '');
            const servingCount = Number(selection.servings) || 1;
            const servingCountLabel = servingCount.toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-US', { maximumFractionDigits: 2 });
            result.push({
                key: 'p:' + String(product.id),
                type: 'product',
                id: String(product.id),
                name: name,
                icon: 'box',
                detail: [brand && brand.name, variant, serving ? servingCountLabel + '× ' + serving : ''].filter(Boolean).join(' · '),
                defaultSlot: 'unassigned',
                defaultLabel: lang === 'cs' ? 'Neurčeno' : 'Unassigned',
                category: product.category || ''
            });
        });

        return result.slice(0, MAX_ROUTINE_ITEMS);
    }

    function getEffectiveSlot(item) {
        const entry = SG.state.routine.entries[item.key];
        return entry && MANUAL_SLOTS.includes(entry.slot) ? entry.slot : item.defaultSlot;
    }

    function ensureTodayLog(items, createIfMissing) {
        const date = localDateKey(new Date());
        const state = SG.state.routine;
        const planned = items.map(function (item) { return item.key; });
        const existing = state.logs[date];
        let changed = false;
        let log = existing;
        if (!existing && createIfMissing) {
            log = state.logs[date] = { planned: planned, completed: [] };
            changed = true;
        } else if (!existing) {
            log = { planned: planned, completed: [] };
        } else {
            const plannedSet = new Set(planned);
            const completed = existing.completed.filter(function (key) { return plannedSet.has(key); });
            changed = existing.planned.length !== planned.length || existing.planned.some(function (key, index) { return key !== planned[index]; }) || completed.length !== existing.completed.length;
            if (changed) log = state.logs[date] = { planned: planned, completed: completed };
        }
        const logDates = Object.keys(state.logs).filter(isDateKey).sort();
        while (logDates.length > MAX_LOG_DAYS) {
            const oldest = logDates.shift();
            delete state.logs[oldest];
            if (oldest === date) log = { planned: planned, completed: [] };
        }
        return { log: log, changed: changed };
    }

    function getWeekData() {
        const today = new Date();
        const days = [];
        for (let offset = 6; offset >= 0; offset -= 1) {
            const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
            const key = localDateKey(date);
            const log = SG.state.routine.logs[key];
            const planned = log && Array.isArray(log.planned) ? log.planned.length : 0;
            const completed = log && Array.isArray(log.completed) ? log.completed.length : 0;
            const percent = planned ? Math.round((completed / planned) * 100) : null;
            days.push({ key: key, date: date, planned: planned, completed: completed, percent: percent });
        }
        return days;
    }

    function getSlotOptions(item, selectedSlot, lang) {
        const t = window.uiTranslations[lang];
        const autoLabel = item.type === 'ingredient' && item.defaultSlot !== 'unassigned' ? t.routineAuto : t.routineUnassigned;
        const options = [{ value: 'auto', label: autoLabel }].concat(MANUAL_SLOTS.map(function (slot) {
            return { value: slot, label: t[SLOT_META[slot].titleKey] };
        }));
        return options.map(function (option) {
            return '<option value="' + option.value + '"' + (selectedSlot === option.value ? ' selected' : '') + '>' + SG.helpers.esc(option.label) + '</option>';
        }).join('');
    }

    function renderItem(item, completed, lang) {
        const t = window.uiTranslations[lang];
        const selectedSlot = SG.state.routine.entries[item.key] ? SG.state.routine.entries[item.key].slot : 'auto';
        const slot = getEffectiveSlot(item);
        const name = SG.helpers.esc(item.name);
        const detail = SG.helpers.esc(item.detail || (lang === 'cs' ? 'Bez dalšího údaje' : 'No additional details'));
        const checkLabel = (completed ? t.routineUnmark : t.routineMark) + ': ' + item.name;
        const titleControl = item.type === 'ingredient'
            ? '<button type="button" class="sg-routine-item__open" data-routine-open="' + item.id + '" aria-label="' + SG.helpers.esc(t.routineOpenDetail + ': ' + item.name) + '">' + name + '</button>'
            : '<strong>' + name + '</strong>';
        return '' +
            '<article class="sg-routine-item' + (completed ? ' is-complete' : '') + '">' +
                '<label class="sg-routine-check" title="' + SG.helpers.esc(checkLabel) + '">' +
                    '<input type="checkbox" data-routine-toggle="' + SG.helpers.esc(item.key) + '" aria-label="' + SG.helpers.esc(checkLabel) + '"' + (completed ? ' checked' : '') + ' />' +
                    '<span aria-hidden="true"></span>' +
                '</label>' +
                '<div class="sg-routine-item__copy">' +
                    '<div class="sg-routine-item__title"><span class="sg-routine-item__icon" aria-hidden="true">' + SG.helpers.svgIcon(item.type === 'ingredient' ? SG.ui.itemIcon(item) : item.icon) + '</span>' + titleControl + '</div>' +
                    '<p>' + detail + '</p>' +
                '</div>' +
                '<div class="sg-routine-item__actions">' +
                    '<label class="sg-routine-slot-label"><span class="sr-only">' + SG.helpers.esc(t.routineTimeFor + ' ' + item.name) + '</span>' +
                        '<select data-routine-slot="' + SG.helpers.esc(item.key) + '" aria-label="' + SG.helpers.esc(t.routineTimeFor + ' ' + item.name) + '" title="' + SG.helpers.esc(t.routineCurrentTime + ': ' + t[SLOT_META[slot].titleKey]) + '">' +
                            getSlotOptions(item, selectedSlot, lang) +
                        '</select>' +
                    '</label>' +
                    '<button type="button" class="sg-routine-item__remove" data-routine-remove="' + SG.helpers.esc(item.key) + '" aria-label="' + SG.helpers.esc(t.routineRemove + ': ' + item.name) + '" title="' + SG.helpers.esc(t.routineRemove) + '">' + SG.ui.icon('close') + '</button>' +
                '</div>' +
            '</article>';
    }

    function renderWeek(days, lang) {
        const t = window.uiTranslations[lang];
        const tracked = days.filter(function (day) { return day.planned > 0; });
        const average = tracked.length
            ? Math.round(tracked.reduce(function (sum, day) { return sum + day.percent; }, 0) / tracked.length)
            : 0;
        const bars = days.map(function (day) {
            const weekday = new Intl.DateTimeFormat(lang === 'cs' ? 'cs-CZ' : 'en-US', { weekday: 'short' }).format(day.date).replace(/\.$/, '');
            const dateLabel = new Intl.DateTimeFormat(lang === 'cs' ? 'cs-CZ' : 'en-US', { day: 'numeric', month: 'numeric' }).format(day.date);
            const value = day.percent === null ? 0 : day.percent;
            const label = day.percent === null
                ? t.routineNoRecord + ' · ' + dateLabel
                : day.completed + '/' + day.planned + ' · ' + day.percent + '% · ' + dateLabel;
            return '<div class="sg-routine-week-day' + (day.key === localDateKey(new Date()) ? ' is-today' : '') + '" aria-label="' + SG.helpers.esc(weekday + ': ' + label) + '" title="' + SG.helpers.esc(weekday + ': ' + label) + '">' +
                '<div class="sg-routine-week-day__bar"><span style="height:' + value + '%"></span></div>' +
                '<strong>' + SG.helpers.esc(weekday) + '</strong>' +
                '<small>' + (day.percent === null ? '—' : value + '%') + '</small>' +
            '</div>';
        }).join('');
        const summary = tracked.length
            ? (tracked.length === 1 ? t.routineWeekSummaryOne : t.routineWeekSummaryMany)
                .replace('{percent}', String(average)).replace('{days}', String(tracked.length))
            : t.routineWeekEmpty;
        return { bars: bars, summary: summary };
    }

    function render() {
        const panel = document.getElementById('routine-panel');
        const groupsElement = document.getElementById('routine-groups');
        if (!panel || !groupsElement || !SG.state || !SG.state.routine) return;
        lastRenderedDate = localDateKey(new Date());
        const items = getPlanItems();
        if (!items.length) {
            panel.classList.add('hidden');
            groupsElement.innerHTML = '';
            return;
        }
        panel.classList.remove('hidden');
        const todayState = ensureTodayLog(items, false);
        if (todayState.changed) SG.saveState();

        const lang = SG.state.lang === 'en' ? 'en' : 'cs';
        const t = window.uiTranslations[lang];
        const today = todayState.log;
        const completedSet = new Set(today.completed);
        const completed = today.completed.length;
        const total = today.planned.length;
        const percent = total ? Math.round((completed / total) * 100) : 0;
        const progressLabel = document.getElementById('routine-progress-label');
        const progressPercent = document.getElementById('routine-progress-percent');
        const progressBar = document.getElementById('routine-progress-bar');
        const progressTrack = document.querySelector('#routine-panel .sg-routine-progress');
        const printDate = document.getElementById('routine-print-date');
        const weekGridElement = document.getElementById('routine-week-grid');
        const resetButton = document.getElementById('routine-reset-today');
        const printButton = document.getElementById('routine-print');
        const title = document.getElementById('routine-title');
        const note = document.getElementById('routine-note');
        const weekGrid = document.getElementById('routine-week-grid');
        const weekSummary = document.getElementById('routine-week-summary');
        const weekTitle = document.getElementById('routine-week-title');

        if (title) title.textContent = t.routineTitle;
        if (progressLabel) progressLabel.textContent = (total === 1 ? t.routineProgressOne : t.routineProgressMany)
            .replace('{done}', String(completed)).replace('{total}', String(total));
        if (progressPercent) progressPercent.textContent = percent + '%';
        if (progressBar) progressBar.style.width = percent + '%';
        if (progressTrack) {
            progressTrack.setAttribute('aria-label', t.routineProgressLabel);
            progressTrack.setAttribute('aria-valuenow', String(percent));
            progressTrack.setAttribute('aria-valuetext', percent + '%');
        }
        if (printDate) printDate.textContent = new Intl.DateTimeFormat(lang === 'cs' ? 'cs-CZ' : 'en-US', { dateStyle: 'long' }).format(new Date());
        if (weekGridElement) weekGridElement.setAttribute('aria-label', t.routineWeekAria);
        if (resetButton) {
            resetButton.textContent = t.routineReset;
            resetButton.disabled = completed === 0;
            resetButton.setAttribute('aria-disabled', String(completed === 0));
        }
        if (printButton) printButton.textContent = t.routinePrint;
        if (note) note.textContent = t.routineDisclaimer;
        if (weekTitle) weekTitle.textContent = t.routineWeekTitle;

        const active = document.activeElement;
        const focusAttr = active && typeof active.getAttribute === 'function' && ['data-routine-toggle', 'data-routine-slot'].find(function (attr) { return active.getAttribute(attr); });
        const focusKey = focusAttr ? active.getAttribute(focusAttr) : null;
        const groups = Object.create(null);
        SLOT_ORDER.forEach(function (slot) { groups[slot] = []; });
        items.forEach(function (item) {
            const slot = getEffectiveSlot(item);
            groups[slot].push(renderItem(item, completedSet.has(item.key), lang));
        });
        groupsElement.innerHTML = SLOT_ORDER.filter(function (slot) { return groups[slot].length; }).map(function (slot) {
            const meta = SLOT_META[slot];
            return '<section class="sg-routine-group" aria-labelledby="routine-group-' + slot + '">' +
                '<h4 id="routine-group-' + slot + '"><span aria-hidden="true">' + SG.helpers.svgIcon(meta.icon) + '</span><span>' + SG.helpers.esc(t[meta.titleKey]) + '</span><small>' + groups[slot].length + '</small></h4>' +
                '<div class="sg-routine-group__items">' + groups[slot].join('') + '</div>' +
            '</section>';
        }).join('');

        if (focusKey && typeof groupsElement.querySelectorAll === 'function') {
            const replacement = Array.from(groupsElement.querySelectorAll('[' + focusAttr + ']')).find(function (el) { return el.getAttribute(focusAttr) === focusKey; });
            if (replacement) replacement.focus({ preventScroll: true });
        }
        const week = renderWeek(getWeekData(), lang);
        if (weekGrid) weekGrid.innerHTML = week.bars;
        if (weekSummary) weekSummary.textContent = week.summary;
    }

    function setSlot(key, slot) {
        const activeKeys = new Set(getPlanItems().map(function (item) { return item.key; }));
        if (!activeKeys.has(key) || !VALID_SLOTS.has(slot)) return false;
        if (slot === 'auto') delete SG.state.routine.entries[key];
        else SG.state.routine.entries[key] = { slot: slot };
        SG.saveState();
        render();
        return true;
    }

    function toggleCompleted(key, checked) {
        const activeKeys = new Set(getPlanItems().map(function (item) { return item.key; }));
        if (!activeKeys.has(key)) return false;
        const date = localDateKey(new Date());
        const state = SG.state.routine;
        const todayState = ensureTodayLog(getPlanItems(), true);
        const log = todayState.log;
        const completed = new Set(log.completed);
        if (checked) completed.add(key);
        else completed.delete(key);
        log.completed = log.planned.filter(function (entry) { return completed.has(entry); });
        SG.saveState();
        render();
        return true;
    }

    function resetToday() {
        const date = localDateKey(new Date());
        const log = SG.state.routine.logs[date];
        if (!log) return false;
        log.completed = [];
        SG.saveState();
        render();
        return true;
    }

    async function confirmResetToday() {
        const lang = SG.state.lang === 'en' ? 'en' : 'cs';
        const t = window.uiTranslations[lang];
        const confirmed = await SG.dialogs.showConfirm({ title: t.routineResetTitle, message: t.routineResetConfirm, confirmText: t.routineReset });
        if (!confirmed) return;
        resetToday();
        SG.helpers.showToast(t.routineResetDone);
    }

    function init() {
        if (initialized) return;
        const panel = document.getElementById('routine-panel');
        if (!panel) return;
        initialized = true;
        // Refresh on the first interaction after midnight and while the tab remains open.
        function refreshDate() {
            if (lastRenderedDate !== localDateKey(new Date())) render();
        }
        if (typeof window.addEventListener === 'function') window.addEventListener('focus', refreshDate);
        if (typeof document.addEventListener === 'function') document.addEventListener('visibilitychange', refreshDate);
        if (typeof window.setInterval === 'function') window.setInterval(refreshDate, 30000);
        panel.addEventListener('change', function (event) {
            const checkbox = event.target.closest('[data-routine-toggle]');
            if (checkbox) {
                toggleCompleted(checkbox.getAttribute('data-routine-toggle'), checkbox.checked);
                return;
            }
            const select = event.target.closest('[data-routine-slot]');
            if (select) setSlot(select.getAttribute('data-routine-slot'), select.value);
        });
        panel.addEventListener('click', function (event) {
            const open = event.target.closest('[data-routine-open]');
            if (open) {
                if (SG.modal && SG.modal.openModal) SG.modal.openModal(Number(open.getAttribute('data-routine-open')));
                return;
            }
            const remove = event.target.closest('[data-routine-remove]');
            if (remove) {
                const key = remove.getAttribute('data-routine-remove');
                if (key.startsWith('i:') && SG.actions && SG.actions.removeFromStack) SG.actions.removeFromStack(Number(key.slice(2)));
                else if (key.startsWith('p:') && SG.products && SG.products.removeFromStack) SG.products.removeFromStack(key.slice(2));
                return;
            }
            const reset = event.target.closest('[data-routine-reset]');
            if (reset) {
                confirmResetToday();
                return;
            }
            const print = event.target.closest('[data-routine-print]');
            if (print) {
                if (SG.closeMobileStack) SG.closeMobileStack();
                window.print();
            }
        });
    }

    SG.routine = {
        SLOT_ORDER: SLOT_ORDER.slice(),
        localDateKey: localDateKey,
        isDateKey: isDateKey,
        normalizeState: normalizeState,
        getPlanItems: getPlanItems,
        getEffectiveSlot: getEffectiveSlot,
        getWeekData: getWeekData,
        render: render,
        setSlot: setSlot,
        toggleCompleted: toggleCompleted,
        resetToday: resetToday,
        init: init,
        exportData: function () { return JSON.parse(JSON.stringify(normalizeState(SG.state.routine))); }
    };
})();
