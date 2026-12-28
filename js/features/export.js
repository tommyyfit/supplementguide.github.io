(function () {
    const SG = window.SG = window.SG || {};

    function groupStackByTiming() {
        const groups = { morning: [], pre: [], intra: [], post: [], evening: [], anytime: [], unassigned: [] };
        SG.helpers.getStackItems().forEach(function (item) {
            groups[item.reviewStatus === 'reviewed' ? SG.helpers.inferTimingSlot(item) : 'unassigned'].push(item);
        });
        return groups;
    }

    function buildExportHeader(lang) {
        const t = window.uiTranslations[lang];
        return [
            'Supplement Guide — ' + t.exportTitle,
            '',
            t.exportGenerated + ': ' + SG.helpers.getFormattedDate(),
            t.exportAuthor + ': tommyy.fit',
            '',
            t.disclaimer
        ].join('\n');
    }

    function buildExportLines(lang) {
        const t = window.uiTranslations[lang];
        const groups = groupStackByTiming();
        const labels = {
            morning: t.morning,
            pre: t.preWorkout,
            intra: t.intraWorkout,
            post: t.postWorkout,
            evening: t.evening,
            anytime: t.anytime, unassigned: t.routineUnassigned || (lang === 'cs' ? 'Neurčeno' : 'Unassigned')
        };
        const lines = [];
        Object.keys(groups).forEach(function (key) {
            const items = groups[key];
            if (!items.length) return;
            lines.push(labels[key]);
            items.forEach(function (item) {
                lines.push('- ' + ((item.name && (item.name[lang] || item.name.cs)) || ''));
                if (item.reviewStatus !== 'reviewed') { lines.push('   ' + t.reviewPendingShort); lines.push('   ' + t.legacyDoseNote); lines.push(''); return; }
                lines.push('   ' + t.compareDosage + ': ' + SG.helpers.getDosage(item, lang));
                lines.push('   ' + t.exportTiming + ': ' + SG.helpers.getTiming(item, lang));
                lines.push('   ' + t.exportBenefits + ': ' + (((item.benefits && (item.benefits[lang] || item.benefits.cs)) || []).join(', ')));
                lines.push('');
            });
        });
        return lines.concat(buildProductExportLines(lang));
    }

    function buildProductExportLines(lang) {
        const selected = SG.products ? SG.products.getSelectedProducts() : [];
        if (!selected.length) return [];
        const lines = [lang === 'cs' ? 'Produkty v plánu' : 'Products in plan'];
        selected.forEach(function (selection) {
            const product = selection.product;
            const brand = (window.supplementBrands || []).find(function (entry) { return entry.id === product.brandId; });
            lines.push((brand ? brand.name : product.brandId) + ' · ' + ((product.name && (product.name[lang] || product.name.cs)) || ''));
            lines.push('   ' + ((product.variant && (product.variant[lang] || product.variant.cs)) || ''));
            lines.push('   ' + selection.servings + '× ' + ((product.manufacturerServing && product.manufacturerServing.text && (product.manufacturerServing.text[lang] || product.manufacturerServing.text.cs)) || ''));
            if (SG.products.hasConflict(product)) {
                lines.push('   ' + (lang === 'cs' ? 'Rozpor ve zdrojích · hodnoty nejsou započítány.' : 'Source conflict · values are not counted.'));
            } else if (!['exact_variant_url', 'page_selected_variant'].includes(product.variantVerificationStatus)) {
                lines.push('   ' + (lang === 'cs' ? 'Varianta nepotvrzena · hodnoty nejsou započítány.' : 'Variant not confirmed · values are not counted.'));
            }
            if (product.regulatoryReviewStatus === 'not_independently_assessed') {
                lines.push('   ' + (lang === 'cs' ? 'Právní posouzení: neprovedeno.' : 'Regulatory review: not assessed.'));
            }
            lines.push('');
        });
        const totals = SG.products.getContributionTotals();
        if (totals.length) {
            lines.push(lang === 'cs' ? 'Známá množství z vybraných produktů:' : 'Known amounts from selected products:');
            totals.forEach(function (item) {
                const label = item.label && (item.label[lang] || item.label.cs);
                lines.push('   ' + (item.contributionType === 'nutrition' ? (lang === 'cs' ? '[Výživa] ' : '[Nutrition] ') : (lang === 'cs' ? '[Doplněk] ' : '[Supplement] ')) + (label || item.componentKey) + ': ' + item.amount + ' ' + SG.products.displayUnit(item.unit, lang));
            });
        }
        return lines;
    }

    function renderProductSection(lang) {
        const selected = SG.products ? SG.products.getSelectedProducts() : [];
        if (!selected.length) return '';
        return '<div style="margin-top:20px;border:1px solid #e5e7eb;border-radius:18px;overflow:hidden;">' +
            '<div style="padding:12px 16px;background:#f8fafc;font-weight:800;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#64748b;">' +
                SG.helpers.esc(lang === 'cs' ? 'Produkty v plánu' : 'Products in plan') +
            '</div>' +
            selected.map(function (selection) {
                const product = selection.product;
                const brand = (window.supplementBrands || []).find(function (entry) { return entry.id === product.brandId; });
                const name = product.name && (product.name[lang] || product.name.cs);
                const variant = product.variant && (product.variant[lang] || product.variant.cs);
                const serving = product.manufacturerServing && product.manufacturerServing.text && (product.manufacturerServing.text[lang] || product.manufacturerServing.text.cs);
                const conflict = SG.products.hasConflict(product);
                const productType = product.productType === 'food' ? (lang === 'cs' ? 'Potravina' : 'Food') : product.productType === 'food_supplement' ? (lang === 'cs' ? 'Doplněk stravy' : 'Food supplement') : (lang === 'cs' ? 'Klasifikace neověřena' : 'Classification not verified');
                return '<div style="padding:14px 16px;border-top:1px solid #eef2f7;">' +
                    '<div style="font-size:13px;font-weight:800;color:#0f172a;">' + SG.helpers.esc((brand ? brand.name : product.brandId) + ' · ' + (name || '')) + '</div>' +
                    '<div style="font-size:10px;color:#64748b;margin-top:3px;">' + SG.helpers.esc(productType) + '</div>' +
                    '<div style="font-size:11px;color:#64748b;margin-top:3px;">' + SG.helpers.esc(variant || '') + ' · ' + SG.helpers.esc(selection.servings + '×') + '</div>' +
                    '<div style="font-size:11px;color:#475569;margin-top:5px;">' + SG.helpers.esc(serving || '') + '</div>' +
                    (conflict ? '<div style="font-size:10px;color:#b45309;margin-top:5px;">' + SG.helpers.esc(lang === 'cs' ? 'Rozpor ve zdrojích · nezapočítáno do součtů z evidovaných etiket.' : 'Source conflict · excluded from label-based totals.') + '</div>' : (!['exact_variant_url', 'page_selected_variant'].includes(product.variantVerificationStatus) ? '<div style="font-size:10px;color:#b45309;margin-top:5px;">' + SG.helpers.esc(lang === 'cs' ? 'Varianta nepotvrzena · nezapočítáno.' : 'Variant not confirmed · excluded.') + '</div>' : '')) +
                    '<div style="font-size:10px;color:#94a3b8;margin-top:5px;">' + SG.helpers.esc(lang === 'cs' ? 'Právní posouzení: neprovedeno.' : 'Regulatory review: not assessed.') + '</div>' +
                '</div>';
            }).join('') +
            (SG.products.getContributionTotals().length ? '<div style="padding:14px 16px;border-top:1px solid #eef2f7;background:#f8fafc;"><div style="font-size:11px;font-weight:800;color:#475569;margin-bottom:8px;">' + SG.helpers.esc(lang === 'cs' ? 'Známá množství z vybraných produktů' : 'Known amounts from selected products') + '</div>' + SG.products.getContributionTotals().map(function (item) {
                const label = item.label && (item.label[lang] || item.label.cs);
                const kind = item.contributionType === 'nutrition' ? (lang === 'cs' ? 'Výživa' : 'Nutrition') : (lang === 'cs' ? 'Doplněk' : 'Supplement');
                return '<div style="display:flex;justify-content:space-between;gap:12px;font-size:11px;color:#334155;padding:3px 0;"><span>' + SG.helpers.esc(kind + ' · ' + (label || item.componentKey)) + '</span><b>' + SG.helpers.esc(item.amount + ' ' + SG.products.displayUnit(item.unit, lang)) + '</b></div>';
            }).join('') + '</div>' : '') +
        '</div>';
    }

    function closeExportModal() {
        if (SG.exportModalEl) SG.ui.dismiss(SG.exportModalEl);
        SG.exportModalEl = null;
    }

    function openExportModal() {
        closeExportModal();
        const t = window.uiTranslations[SG.state.lang];
        const overlay = document.createElement('div');
        overlay.id = 'export-modal-overlay';
        overlay.className = 'fixed inset-0 bg-black/60 z-[250] flex items-center justify-center p-4 backdrop-blur-sm';
        overlay.innerHTML = '' +
            '<div class="w-full max-w-md bg-white dark:bg-[#1C1C1E] rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden">' +
                '<div class="px-6 py-5 border-b border-slate-100 dark:border-white/5 bg-slate-50/60 dark:bg-white/5">' +
                    '<h3 class="font-black text-slate-900 dark:text-white text-lg">' + SG.helpers.esc(t.exportTitle) + '</h3>' +
                    '<p class="text-sm text-slate-500 dark:text-slate-400 mt-1">' + SG.helpers.esc(t.exportSubtitle) + '</p>' +
                '</div>' +
                '<div class="p-5 grid grid-cols-2 gap-3">' +
                    '<button id="btn-export-txt" type="button" class="px-4 py-4 rounded-2xl bg-slate-100 dark:bg-[#2C2C2E] text-slate-800 dark:text-white font-black text-sm hover:bg-brand-500 hover:text-white transition-all">TXT</button>' +
                    '<button id="btn-export-pdf" type="button" class="px-4 py-4 rounded-2xl bg-slate-100 dark:bg-[#2C2C2E] text-slate-800 dark:text-white font-black text-sm hover:bg-brand-500 hover:text-white transition-all">PDF</button>' +
                '</div>' +
                '<div class="p-5 pt-0">' +
                    '<button id="btn-export-close" type="button" class="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-[#2C2C2E] text-slate-700 dark:text-slate-200 font-black text-xs uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-[#3A3A3C] transition-all">' + SG.helpers.esc(t.exportCancel) + '</button>' +
                '</div>' +
            '</div>';
        overlay.addEventListener('click', function (event) { if (event.target === overlay) closeExportModal(); });
        SG.ui.present(overlay, t.exportTitle, closeExportModal);
        SG.exportModalEl = overlay;
        overlay.querySelector('#btn-export-close').addEventListener('click', closeExportModal);
        overlay.querySelector('#btn-export-txt').addEventListener('click', doTXTExport);
        overlay.querySelector('#btn-export-pdf').addEventListener('click', doPDFExport);
    }

    function exportStackText() {
        const t = window.uiTranslations[SG.state.lang];
        if (!(SG.state.stack || []).length && !(SG.state.productStack || []).length) {
            SG.helpers.showToast(t.exportEmpty, 'warn');
            return;
        }
        openExportModal();
    }

    function doTXTExport() {
        const lang = SG.state.lang;
        const content = buildExportHeader(lang) + '\n\n' + buildExportLines(lang).join('\n');
        SG.helpers.downloadFile(SG.helpers.getFileName('txt'), content, 'text/plain;charset=utf-8');
        closeExportModal();
        SG.helpers.showToast(window.uiTranslations[lang].txtExportReady);
    }

    function doPDFExport() {
        const lang = SG.state.lang;
        const t = window.uiTranslations[lang];
        const wrapper = document.createElement('div');
        wrapper.style.padding = '32px';
        wrapper.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        wrapper.style.color = '#0f172a';
        wrapper.style.background = '#ffffff';
        const groups = groupStackByTiming();
        const labels = { morning: t.morning, pre: t.preWorkout, intra: t.intraWorkout, post: t.postWorkout, evening: t.evening, anytime: t.anytime, unassigned: t.routineUnassigned || (lang === 'cs' ? 'Neurčeno' : 'Unassigned') };
        function renderSection(key) {
            const groupItems = groups[key];
            if (!groupItems.length) return '';
            return '' +
                '<div style="margin-top:20px;border:1px solid #e5e7eb;border-radius:18px;overflow:hidden;">' +
                    '<div style="padding:12px 16px;background:#f8fafc;font-weight:800;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#64748b;">' + labels[key] + '</div>' +
                    groupItems.map(function (item) {
                        return '' +
                            '<div style="padding:16px;border-top:1px solid #eef2f7;">' +
                                '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">' +
                                    '<div style="font-size:20px;">' + SG.helpers.svgIcon(SG.ui.itemIcon(item)) + '</div>' +
                                    '<div style="font-size:15px;font-weight:800;color:#0f172a;">' + SG.helpers.esc((item.name && (item.name[lang] || item.name.cs)) || '') + '</div>' +
                                '</div>' +
                                '<div style="font-size:11px;color:#475569;line-height:1.7;">' +
                                    '<div><strong>' + SG.helpers.esc(t.compareDosage) + ':</strong> ' + SG.helpers.esc(SG.helpers.getDosage(item, lang)) + '</div>' +
                                    '<div><strong>' + SG.helpers.esc(t.exportTiming) + ':</strong> ' + SG.helpers.esc(SG.helpers.getTiming(item, lang)) + '</div>' +
                                    (item.reviewStatus === 'reviewed' ? '<div><strong>' + SG.helpers.esc(t.exportBenefits) + ':</strong> ' + SG.helpers.esc((((item.benefits && (item.benefits[lang] || item.benefits.cs)) || []).join(' · '))) + '</div>' : '<div>' + SG.helpers.esc(t.reviewPendingShort) + '</div>') +
                                '</div>' +
                            '</div>';
                    }).join('') +
                '</div>';
        }
        wrapper.innerHTML = '' +
            '<div style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start;">' +
                '<div>' +
                    '<div style="font-size:28px;font-weight:900;color:#0f172a;line-height:1;">' + SG.helpers.esc(t.exportTitle) + '</div>' +
                    '<div style="font-size:12px;color:#64748b;margin-top:6px;">' + SG.helpers.esc(t.exportSubtitle) + '</div>' +
                '</div>' +
                '<div style="text-align:right;font-size:11px;color:#64748b;line-height:1.7;">' +
                    '<div><strong>' + SG.helpers.esc(t.exportGenerated) + ':</strong> ' + SG.helpers.esc(SG.helpers.getFormattedDate()) + '</div>' +
                    '<div><strong>' + SG.helpers.esc(t.exportAuthor) + ':</strong> tommyy.fit</div>' +
                '</div>' +
            '</div>' +
            ['morning', 'pre', 'intra', 'post', 'evening', 'anytime', 'unassigned'].map(renderSection).join('') +
            renderProductSection(lang) +
            '<div style="margin-top:28px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:10px;color:#9ca3af;text-align:center;">' + SG.helpers.esc(t.disclaimer) + ' · Supplement Guide ' + SG.constants.VERSION + ' · tommyy.fit</div>';

        if (typeof window.html2pdf !== 'function') {
            const previousPrintRoot = document.getElementById('pdf-print-root');
            if (previousPrintRoot) previousPrintRoot.remove();
            const printRoot = document.createElement('section');
            printRoot.id = 'pdf-print-root';
            printRoot.lang = lang;
            printRoot.innerHTML = wrapper.innerHTML;
            document.body.appendChild(printRoot);
            const cleanup = function () { if (printRoot.isConnected) printRoot.remove(); window.removeEventListener('afterprint', cleanup); };
            window.addEventListener('afterprint', cleanup, { once: true });
            closeExportModal();
            try {
                if (typeof window.print !== 'function') throw new Error('Print is not available.');
                window.print(); cleanup();
                SG.helpers.showToast(lang === 'cs' ? 'V tiskovém dialogu zvol „Uložit jako PDF“.' : 'Choose “Save as PDF” in the print dialog.');
            } catch (error) {
                cleanup(); console.warn('Native PDF print fallback failed.', error);
                SG.helpers.showToast(lang === 'cs' ? 'PDF export se nepodařil.' : 'PDF export failed.', 'warn');
            }
            return;
        }

        try {
            window.html2pdf().set({
                margin: 10,
                filename: SG.helpers.getFileName('pdf'),
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            }).from(wrapper).save().then(function () {
                SG.helpers.showToast(window.uiTranslations[lang].pdfExportReady);
            }).catch(function (error) {
                console.warn('PDF export failed.', error);
                SG.helpers.showToast(lang === 'cs' ? 'PDF export se nepodařil.' : 'PDF export failed.', 'warn');
            });
        } catch (error) {
            console.warn('PDF export could not start.', error);
            SG.helpers.showToast(lang === 'cs' ? 'PDF export se nepodařil.' : 'PDF export failed.', 'warn');
        }
        closeExportModal();
    }

    function copyStackToClipboard() {
        const t = window.uiTranslations[SG.state.lang];
        if (!(SG.state.stack || []).length && !(SG.state.productStack || []).length) {
            SG.helpers.showToast(t.stackEmpty, 'warn');
            return;
        }
        const lang = SG.state.lang;
        const content = buildExportHeader(lang) + '\n\n' + buildExportLines(lang).join('\n');
        SG.helpers.copyToClipboard(content, function () {
            SG.helpers.showToast(t.copy);
        });
    }

    SG.exporter = {
        groupStackByTiming: groupStackByTiming,
        buildExportHeader: buildExportHeader,
        buildExportLines: buildExportLines,
        openExportModal: openExportModal,
        closeExportModal: closeExportModal,
        exportStackText: exportStackText,
        doTXTExport: doTXTExport,
        doPDFExport: doPDFExport,
        copyStackToClipboard: copyStackToClipboard
    };
})();
