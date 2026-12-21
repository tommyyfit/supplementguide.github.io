(function () {
    const SG = window.SG = window.SG || {};

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function capitalize(value) {
        return value ? value.charAt(0).toUpperCase() + value.slice(1) : '';
    }

    function esc(value) {
        if (value == null) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function normalizeText(value) {
        return String(value || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    function getStackItems() {
        return (SG.state.stack || []).map(id => (window.supplements || []).find(item => Number(item.id) === Number(id))).filter(Boolean);
    }

    function getDosage(item, lang) {
        if (!item || item.reviewStatus !== 'reviewed') return lang === 'cs' ? 'Čeká na kontrolu' : 'Pending review';
        return typeof item.dosage === 'string' ? item.dosage : ((item.dosage && (item.dosage[lang] || item.dosage.cs)) || '');
    }

    function getTiming(item, lang) {
        if (!item || item.reviewStatus !== 'reviewed') return lang === 'cs' ? 'Čeká na kontrolu' : 'Pending review';
        return (item.timing && (item.timing[lang] || item.timing.cs)) || '—';
    }

    function formatSavedDate(iso) {
        if (!iso) return '—';
        try {
            return new Date(iso).toLocaleDateString(SG.state.lang === 'cs' ? 'cs-CZ' : 'en-US', { day: '2-digit', month: 'short' });
        } catch (error) {
            return '—';
        }
    }

    function getFormattedDate() {
        return new Date().toLocaleDateString(SG.state.lang === 'cs' ? 'cs-CZ' : 'en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    function getFileName(ext) {
        const slug = SG.state.lang === 'cs' ? 'suplement-guide-stack' : 'supplement-guide-stack';
        return slug + '-' + new Date().toISOString().slice(0, 10) + '.' + ext;
    }

    function downloadFile(filename, content, type) {
        const blob = new Blob([content], { type: type });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
    }

    function fallbackCopy(text, onSuccess) {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        area.setAttribute('readonly', '');
        document.body.appendChild(area);
        area.select();
        let copied = false;
        try {
            copied = document.execCommand('copy') === true;
        } catch (error) {
            console.warn('Clipboard fallback failed.', error);
        }
        area.remove();
        if (copied) {
            if (onSuccess) onSuccess();
            return true;
        }
        showToast(SG.state.lang === 'cs' ? 'Kopírování se nepodařilo.' : 'Copying failed.', 'warn');
        return false;
    }

    function copyToClipboard(text, onSuccess) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).then(function () {
                if (onSuccess) onSuccess();
                return true;
            }).catch(function () {
                return fallbackCopy(text, onSuccess);
            });
        }
        return fallbackCopy(text, onSuccess);
    }

    function showToast(message, type) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        const kind = type === 'warn' ? 'warn' : 'success';
        toast.className = 'toast flex items-center gap-2 border ' + (kind === 'warn' ? 'border-yellow-500/50' : 'border-brand-500/50');
        const icon = document.createElement('span');
        icon.innerHTML = svgIcon(kind === 'warn' ? 'alert' : 'check');
        const copy = document.createElement('span');
        copy.textContent = String(message == null ? '' : message);
        toast.append(icon, copy);
        container.appendChild(toast);
        setTimeout(function () {
            toast.style.opacity = '0';
            setTimeout(function () { toast.remove(); }, 300);
        }, 2500);
    }

    function hasReviewedRelation(a, b, field) {
        const aId = Number(a && a.id);
        const bId = Number(b && b.id);
        if (!Number.isSafeInteger(aId) || !Number.isSafeInteger(bId) || aId === bId) return false;

        function matches(source, targetId) {
            return (Array.isArray(source && source[field]) ? source[field] : []).some(function (record) {
                return !!record &&
                    record.status === 'reviewed' &&
                    typeof record.reviewedAt === 'string' &&
                    !!record.reviewedAt &&
                    typeof record.reviewerRole === 'string' &&
                    !!record.reviewerRole.trim() &&
                    Array.isArray(record.targetItemIds) &&
                    record.targetItemIds.some(function (id) { return Number(id) === targetId; }) &&
                    Array.isArray(record.sourceIds) &&
                    record.sourceIds.some(function (id) { return typeof id === 'string' && !!id.trim(); });
            });
        }

        return matches(a, bId) || matches(b, aId);
    }

    function hasSynergy(a, b) {
        return hasReviewedRelation(a, b, 'pairings');
    }

    function hasConflict(a, b) {
        return hasReviewedRelation(a, b, 'interactions');
    }

    function hasSharedIngredientReference(a, b) {
        const ids = new Set((Array.isArray(a && a.ingredientRefs) ? a.ingredientRefs : [])
            .map(Number).filter(Number.isSafeInteger));
        return (Array.isArray(b && b.ingredientRefs) ? b.ingredientRefs : [])
            .some(function (id) { return ids.has(Number(id)); });
    }

    function countSynergies(items) {
        let count = 0;
        for (let i = 0; i < items.length; i += 1) {
            for (let j = i + 1; j < items.length; j += 1) {
                if (hasSynergy(items[i], items[j])) count += 1;
            }
        }
        return count;
    }

    function countSharedIngredientReferences(items) {
        let count = 0;
        for (let i = 0; i < items.length; i += 1) {
            for (let j = i + 1; j < items.length; j += 1) {
                if (hasSharedIngredientReference(items[i], items[j])) count += 1;
            }
        }
        return count;
    }

    function inferTimingSlot(item){const x=normalizeText((item&&item.timing&&(item.timing[SG.state.lang]||item.timing.cs))||'');if(/pre workout|before training|pred treninkem|před tréninkem/.test(x))return'pre';if(/intra workout|during training|behem treninku|během tréninku/.test(x))return'intra';if(/post workout|after training|po treninku|po tréninku/.test(x))return'post';if(/evening|before bed|pred spanim|před spaním|vecer|večer|night/.test(x))return'evening';if(/morning|rano|ráno|dopoledne/.test(x))return'morning';return'anytime';}

    function buildScheduleBadge(item, lang) {
        const name = (item.name && (item.name[lang] || item.name.cs)) || '';
        const dose = item && item.reviewStatus === 'reviewed' ? getDosage(item, lang) : (lang === 'cs' ? 'ověřit etiketu' : 'check label');
        return '' +
            '<div class="group bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 px-3 py-2 rounded-2xl text-xs font-bold dark:text-white shadow-sm flex justify-between items-center gap-2 transition-all hover:border-brand-500 cursor-pointer" onclick="openModal(' + item.id + ')">' +
                '<span class="truncate">' + esc(name) + '</span>' +
                '<div class="flex items-center gap-2">' +
                    '<span class="text-brand-500 font-black whitespace-nowrap">' + esc(dose) + '</span>' +
                    '<button type="button" data-remove-id="' + item.id + '" onclick="event.stopPropagation()" class="ml-1 text-red-500 hover:text-red-600 transition-all text-[14px] leading-none p-1">✕</button>' +
                '</div>' +
            '</div>';
    }

    function buildFitNote(item, lang) {
        const stackItems = getStackItems().filter(function (other) { return Number(other.id) !== Number(item.id); });
        if (!stackItems.length) {
            return lang === 'cs'
                ? 'Katalog zatím nemá s čím tuto položku porovnat. Nejde o potvrzení bezpečnosti ani vhodnosti.'
                : 'There are no selected items to compare against. This does not confirm safety or suitability.';
        }
        const conflictMatch = stackItems.find(function (other) { return hasConflict(item, other); });
        if (conflictMatch) {
            const partner = (conflictMatch.name && (conflictMatch.name[lang] || conflictMatch.name.cs)) || '';
            return lang === 'cs'
                ? 'Katalog označuje možnou kolizi s položkou ' + partner + '. Ověř konkrétní kombinaci a dávky; seznam není úplnou kontrolou interakcí.'
                : 'The catalogue flags a possible conflict with ' + partner + '. Verify the specific combination and doses; this is not a complete interaction check.';
        }
        const synergyMatch = stackItems.find(function (other) { return hasSynergy(item, other); });
        if (synergyMatch) {
            const partner = (synergyMatch.name && (synergyMatch.name[lang] || synergyMatch.name.cs)) || '';
            return lang === 'cs'
                ? 'Katalog uvádí možnou kombinaci s položkou ' + partner + '. Neznamená to prokázanou synergii ani potvrzení bezpečnosti.'
                : 'The catalogue lists a possible pairing with ' + partner + '. This does not prove synergy or confirm safety.';
        }
        const overlapMatch = stackItems.find(function (other) { return hasSharedIngredientReference(item, other); });
        if (overlapMatch) {
            const partner = (overlapMatch.name && (overlapMatch.name[lang] || overlapMatch.name.cs)) || '';
            return lang === 'cs'
                ? 'Obě položky mají stejný strukturovaný odkaz na ingredienci (' + partner + '). To samo o sobě neurčuje množství; zkontroluj etikety a dávky.'
                : 'Both items share a structured ingredient reference (' + partner + '). This does not establish the amount; check labels and serving sizes.';
        }
        return lang === 'cs'
            ? 'Katalog mezi vybranými položkami neoznačil přímou vazbu. Absence upozornění ale neznamená, že je kombinace bezpečná.'
            : 'The catalogue did not flag a direct relationship between these items. The absence of a warning does not mean the combination is safe.';
    }

    function encodeSharePayload(payload) {
        const json = JSON.stringify(payload);
        if (typeof TextEncoder === 'function') {
            const bytes = new TextEncoder().encode(json);
            let binary = '';
            bytes.forEach(function (byte) { binary += String.fromCharCode(byte); });
            return btoa(binary);
        }
        return btoa(unescape(encodeURIComponent(json)));
    }

    function decodeSharePayload(encoded) {
        if (typeof encoded !== 'string' || !encoded || encoded.length > 8192) {
            throw new Error('Invalid shared stack payload.');
        }
        const binary = atob(encoded);
        let json;
        if (typeof TextDecoder === 'function') {
            const bytes = Uint8Array.from(binary, function (character) { return character.charCodeAt(0); });
            json = new TextDecoder().decode(bytes);
        } else {
            json = decodeURIComponent(escape(binary));
        }
        return JSON.parse(json);
    }

    function safeExternalUrl(value) {
        try {
            const url = new URL(String(value), window.location.href);
            return url.protocol === 'https:' ? url.href : '';
        } catch (error) {
            return '';
        }
    }

    const iconPaths = {"pill":"M8 4a5 5 0 0 0-5 5l8 8a5 5 0 0 0 7-7L10 2M8 13l7-7","strength":"M3 9v6m4-8v10m10-10v10m4-8v6M7 12h10","bolt":"m13 2-9 12h7l-1 8 10-12h-7z","shield":"M12 3l8 3v6c0 5-5 8-8 10-3-2-8-5-8-10V6z","moon":"M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z","sun":"M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0","drop":"M12 3C8 9 5 12 5 15a7 7 0 0 0 14 0c0-3-3-6-7-12z","brain":"M12 5a4 4 0 0 0-7 3 4 4 0 0 0 0 7 4 4 0 0 0 7 4 4 4 0 0 0 7-4 4 4 0 0 0 0-7 4 4 0 0 0-7-3v14","check":"m5 12 4 4L19 6","info":"M12 11v5m0-8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0","alert":"M12 3 2 20h20zM12 9v5m0 3h.01","grid":"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z","clock":"M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0","plus":"M12 5v14M5 12h14","compare":"M3 7h17l-4-4m4 4-4 4M21 17H4l4-4m-4 4 4 4","search":"M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0m-1 5 5 5"};
    const iconAliases = {"Síla":"strength","Zdraví":"shield","Spánek":"moon","Energie":"bolt","Nootropika":"brain","🌅":"sun","⚡":"bolt","💧":"drop","💪":"strength","🌙":"moon","◷":"clock","—":"clock","▦":"grid","◈":"pill"};
    function svgIcon(key) {
        const name = Object.hasOwn(iconAliases, key) ? iconAliases[key] : key;
        const path = Object.hasOwn(iconPaths, name) ? iconPaths[name] : iconPaths.pill;
        return '<svg class="sg-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
    }
    SG.helpers = {
        svgIcon: svgIcon,
        clamp: clamp,
        capitalize: capitalize,
        esc: esc,
        normalizeText: normalizeText,
        getStackItems: getStackItems,
        getDosage: getDosage,
        getTiming: getTiming,
        formatSavedDate: formatSavedDate,
        getFormattedDate: getFormattedDate,
        getFileName: getFileName,
        downloadFile: downloadFile,
        copyToClipboard: copyToClipboard,
        showToast: showToast,
        hasSynergy: hasSynergy,
        hasConflict: hasConflict,
        hasSharedIngredientReference: hasSharedIngredientReference,
        countSynergies: countSynergies,
        countSharedIngredientReferences: countSharedIngredientReferences,
        inferTimingSlot: inferTimingSlot,
        buildScheduleBadge: buildScheduleBadge,
        buildFitNote: buildFitNote,
        encodeSharePayload: encodeSharePayload,
        decodeSharePayload: decodeSharePayload,
        safeExternalUrl: safeExternalUrl
    };
})();
