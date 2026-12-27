(function () {
    const SG = window.SG = window.SG || {};

    function getReviewedRelationLabels(item, field, lang) {
        return (Array.isArray(item && item[field]) ? item[field] : []).filter(function (record) {
            return record && record.status === 'reviewed' &&
                typeof record.reviewedAt === 'string' && !!record.reviewedAt &&
                typeof record.reviewerRole === 'string' && !!record.reviewerRole.trim() &&
                Array.isArray(record.targetItemIds) && record.targetItemIds.length > 0 &&
                Array.isArray(record.sourceIds) && record.sourceIds.length > 0;
        }).map(function (record) {
            const label = record.label;
            return typeof label === 'string' ? label : (label && (label[lang] || label.cs)) || '';
        }).filter(Boolean);
    }

    function openModal(id) {
        SG.currentModalId = Number(id);
        const item = (window.supplements || []).find(function (entry) { return Number(entry.id) === Number(id); });
        if (!item) return;
        const modal = SG.dom.modal || document.getElementById('modal-backdrop');
        if (!modal) return;
        const wasHidden = modal.classList.contains('hidden');
        if (wasHidden) SG.modalPreviousFocus = document.activeElement;
        const lang = SG.state.lang;
        const t = window.uiTranslations[lang];
        const needsReview = item.reviewStatus !== 'reviewed';
        const setText = function (idName, value) {
            const element = document.getElementById(idName);
            if (element) element.innerText = value;
        };
        const modalIcon = document.getElementById('m-icon'); if (modalIcon) modalIcon.innerHTML = SG.helpers.svgIcon(SG.ui.itemIcon(item));
        setText('m-title', (item.name && (item.name[lang] || item.name.cs)) || '');
        setText('m-desc', needsReview ? t.legacyPendingDescription : ((item.description && (item.description[lang] || item.description.cs)) || ''));
        setText('m-category', (t.cats && t.cats[item.category]) || item.category);
        setText('m-dosage', SG.helpers.getDosage(item, lang));
        setText('m-dose-note', needsReview ? t.legacyDoseNote : t.manufacturerDoseNote);
        const reviewNote = document.getElementById('m-review-note'); if (reviewNote) { reviewNote.classList.toggle('hidden', !needsReview); reviewNote.innerText = needsReview ? t.reviewPending : ''; }
        setText('m-timing', SG.helpers.getTiming(item, lang));

        const fitNote = document.getElementById('m-fit-note');
        if (fitNote) {
            const fitText = SG.helpers.buildFitNote(item, lang);
            fitNote.classList.toggle('hidden', !fitText);
            fitNote.innerText = fitText || '';
        }

        const reviewBadge = document.getElementById('m-confidence');
        if (reviewBadge) reviewBadge.innerHTML = '<span class="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border text-slate-600 bg-slate-50 dark:bg-white/5 dark:text-slate-300 border-slate-200 dark:border-white/10">' + SG.helpers.esc(needsReview ? t.reviewPendingShort : t.reviewedShort) + '</span>';

        const benefits = document.getElementById('m-benefits');
        if (benefits) {
            benefits.innerHTML = needsReview ? '<li>' + SG.helpers.esc(t.legacyBenefitsHidden) + '</li>' : (((item.benefits && (item.benefits[lang] || item.benefits.cs)) || []).map(function (value) { return '<li>• ' + SG.helpers.esc(value) + '</li>'; })).join('');
        }

        const synergyEl = document.getElementById('m-synergy');
        const conflictEl = document.getElementById('m-conflict');
        const reviewedPairings = getReviewedRelationLabels(item, 'pairings', lang);
        const reviewedInteractions = getReviewedRelationLabels(item, 'interactions', lang);
        if (synergyEl) {
            synergyEl.innerHTML = reviewedPairings.length
                ? reviewedPairings.map(function (value) { return '<span class="bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-brand-100 dark:border-brand-800">' + SG.helpers.esc(value) + '</span>'; }).join('')
                : '<span class="text-slate-400 dark:text-slate-500 text-[10px]">' + (lang === 'cs' ? 'Bez odborně posouzených záznamů' : 'No evidence-reviewed records') + '</span>';
        }
        if (conflictEl) {
            conflictEl.innerHTML = reviewedInteractions.length
                ? reviewedInteractions.map(function (value) { return '<span class="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-red-100 dark:border-red-800">' + SG.helpers.esc(value) + '</span>'; }).join('')
                : '<span class="text-slate-400 dark:text-slate-500 text-[10px]">' + (lang === 'cs' ? 'Bez odborně posouzených záznamů' : 'No evidence-reviewed records') + '</span>';
        }

        const studiesContainer = document.getElementById('m-studies-container');
        const studiesList = document.getElementById('m-studies');
        if (studiesContainer && studiesList) {
            const safeStudies = (item.studies || []).map(SG.helpers.safeExternalUrl).filter(Boolean);
            if (safeStudies.length) {
                studiesContainer.classList.remove('hidden');
                studiesList.innerHTML = safeStudies.map(function (link, index) {
                    return '' +
                        '<a href="' + SG.helpers.esc(link) + '" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between group/study bg-white dark:bg-white/5 p-3 rounded-xl border border-slate-100 dark:border-white/5 hover:border-brand-500 transition-all">' +
                            '<span class="text-xs font-bold text-slate-700 dark:text-slate-300">' + SG.helpers.esc(t.legacySourceLabel || t.studyLabel) + ' #' + (index + 1) + '</span>' +
                            SG.ui.icon('external') +
                        '</a>';
                }).join('');
            } else {
                studiesContainer.classList.add('hidden');
                studiesList.innerHTML = '';
            }
        }

        const compareBtn = document.getElementById('m-compare-btn');
        if (compareBtn) {
            const inCompare = (SG.state.compareList || []).includes(item.id);
            const full = (SG.state.compareList || []).length >= 3 && !inCompare;
            compareBtn.innerHTML = SG.ui.icon(inCompare ? 'check' : 'compare') + ' ' + SG.helpers.esc(t.compareBtn);
            compareBtn.disabled = full;
            compareBtn.setAttribute('aria-pressed', String(inCompare));
            compareBtn.className = 'text-xs font-black px-4 py-3.5 rounded-2xl transition active:scale-95 border ' + (inCompare
                ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 border-brand-200 dark:border-brand-800'
                : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 border-transparent hover:bg-brand-500 hover:text-white') + (full ? ' opacity-40 cursor-not-allowed' : '');
            compareBtn.onclick = full ? null : function () { SG.compare.toggleCompare(item.id); };
        }

        const toggleBtn = document.getElementById('m-toggle-btn');
        if (toggleBtn) {
            const active = (SG.state.stack || []).includes(item.id);
            toggleBtn.innerText = active ? t.removeStack : t.addStack;
            toggleBtn.onclick = function () {
                SG.actions.toggleItem(item.id);
                closeModal();
            };
        }

        modal.classList.remove('hidden');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(function () {
            if (modal.classList.contains('hidden')) return;
            modal.classList.remove('opacity-0');
            const content = document.getElementById('modal-content');
            if (content) content.classList.remove('scale-95');
            if (wasHidden) { const closeButton = document.getElementById('m-close-btn'); if (closeButton) closeButton.focus({ preventScroll: true }); }
        });
    }

    function closeModal() {
        const modal = SG.dom.modal || document.getElementById('modal-backdrop');
        if (!modal || modal.classList.contains('hidden')) return;
        modal.classList.add('opacity-0');
        modal.setAttribute('aria-hidden', 'true');
        const content = document.getElementById('modal-content');
        if (content) content.classList.add('scale-95');
        modal.classList.add('hidden');
        document.body.style.overflow = '';
        const id = SG.currentModalId;
        SG.currentModalId = null;
        const previous = SG.modalPreviousFocus;
        SG.modalPreviousFocus = null;
        // Toggling a selection can replace the calling card.
        const opener = previous?.isConnected && previous !== document.body
            ? previous : document.querySelector(`#catalog-grid [data-action="detail"][data-id="${id}"]`);
        (opener || SG.dom.searchInput)?.focus({ preventScroll: true });
    }

    SG.modal = {
        openModal: openModal,
        getReviewedRelationLabels,
        closeModal: closeModal
    };
})();
