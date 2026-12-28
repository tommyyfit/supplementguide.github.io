import { icon } from '../shared/icons.js';

export function initUpdatesModal() {
    if (!document.getElementById('updates-modal')) {
        const modalHTML = `
        <div id="updates-modal" class="fixed inset-0 z-[250] hidden" role="dialog" aria-modal="true" aria-labelledby="updates-title">
            <div class="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity opacity-0" id="updates-backdrop"></div>
            
            <div class="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
                <div id="updates-content" class="w-full bg-white/90 dark:bg-[#1C1C1E]/90 backdrop-blur-2xl rounded-[2rem] shadow-2xl border border-white/50 dark:border-white/10 flex flex-col max-h-[85vh] transform scale-95 opacity-0 transition-all duration-300 pointer-events-auto overflow-hidden">
                    
                    <div class="px-6 py-5 border-b border-slate-200/50 dark:border-white/10 flex justify-between items-center bg-white/50 dark:bg-[#2C2C2E]/50 shrink-0">
                        <h2 class="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span id="updates-title">Release notes</span>
                        </h2>
                        <button id="updates-close" class="p-2 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition">
                            ${icon('close')}
                        </button>
                    </div>

                    <div class="overflow-y-auto p-6 custom-scrollbar space-y-8" id="updates-body" tabindex="0" role="region" aria-labelledby="updates-title">
                        </div>

                    <div class="p-5 border-t border-slate-200/50 dark:border-white/10 bg-slate-50/80 dark:bg-[#2C2C2E]/80 shrink-0">
                        <button id="updates-ok-btn" class="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold shadow-lg shadow-brand-500/30 transition transform active:scale-95">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    const toggleBtn = document.getElementById('updates-toggle');
    const modal = document.getElementById('updates-modal');
    const backdrop = document.getElementById('updates-backdrop');
    const content = document.getElementById('updates-content');
    const closeBtn = document.getElementById('updates-close');
    const okBtn = document.getElementById('updates-ok-btn');

    if (window.SG.safeStorage.get('sgSeenVersion') === window.SG.constants.VERSION) {
        toggleBtn?.lastElementChild?.setAttribute('hidden', '');
    }
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => openUpdates(modal, backdrop, content));
    }

    [closeBtn, okBtn, backdrop].forEach(el => {
        if (el) el.addEventListener('click', () => closeUpdates(modal, backdrop, content));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeUpdates(modal, backdrop, content);
        }
    });
}

let updatesReturnFocus = null;
let openGeneration = 0;
async function openUpdates(modal, backdrop, content) {
    updatesReturnFocus = document.activeElement;
    const generation = ++openGeneration;
    const body = document.getElementById('updates-body');
    const cs = window.SG.state.lang === 'cs';
    localizeUpdates(cs);
    body.textContent = cs ? 'Načítání historie…' : 'Loading release notes…';
    body.setAttribute('aria-busy', 'true');
    body.scrollTop = 0;
    modal.classList.remove('hidden');
    // Animation frame for transition
    requestAnimationFrame(() => {
        backdrop.classList.remove('opacity-0');
        content.classList.remove('scale-95', 'opacity-0');
        content.classList.add('scale-100', 'opacity-100');
    });
    document.body.classList.add('updates-open');
    document.getElementById('updates-close')?.focus();
    // The full archive is in the offline shell, but not in the boot module graph.
    try {
        const { changeLogData } = await import('../../updates.js');
        if (generation !== openGeneration) return;
        renderUpdatesContent(body, cs, changeLogData);
        document.getElementById('updates-toggle')?.lastElementChild?.setAttribute('hidden', '');
        window.SG.safeStorage.set('sgSeenVersion', changeLogData[0].version);
    } catch {
        if (generation !== openGeneration) return;
        body.textContent = cs ? 'Historii se nepodařilo načíst. Obnov stránku a zkus to znovu.' : 'Release notes could not load. Reload the page and try again.';
    } finally {
        if (generation === openGeneration) body.removeAttribute('aria-busy');
    }
}

function closeUpdates(modal, backdrop, content) {
    const generation = ++openGeneration;
    backdrop.classList.add('opacity-0');
    content.classList.remove('scale-100', 'opacity-100');
    content.classList.add('scale-95', 'opacity-0');

    setTimeout(() => {
        if (generation !== openGeneration) return;
        modal.classList.add('hidden');
        document.body.classList.remove('updates-open');
        (updatesReturnFocus?.isConnected ? updatesReturnFocus : document.getElementById('updates-toggle'))?.focus({preventScroll:true});
        updatesReturnFocus = null;
    }, 300);
}

function localizeUpdates(cs) {
    const title = document.getElementById('updates-title'); if (title) title.textContent = cs ? 'Historie verzí' : 'Release notes';
    const close = document.getElementById('updates-close'); if (close) close.setAttribute('aria-label', cs ? 'Zavřít' : 'Close');
    const ok = document.getElementById('updates-ok-btn'); if (ok) ok.textContent = cs ? 'Zavřít' : 'Close';
}

function renderUpdatesContent(container, cs, changeLogData) {
    container.innerHTML = (cs ? '<p class="sg-history-note">Starší poznámky k vydání jsou v angličtině.</p>' : '') + changeLogData.map(log => `
        <div class="space-y-4">
            <div class="flex items-center justify-between">
                <div>
                    <div class="flex items-center gap-2 mb-1">
                        <span class="text-xs font-bold px-2 py-0.5 rounded text-brand-700 bg-brand-100 dark:text-brand-300 dark:bg-brand-900/40 border border-brand-200 dark:border-brand-800">v${log.version}</span>
                        <span class="text-xs text-slate-400 font-medium">${log.date}</span>
                    </div>
                    <h3 lang="${cs && log.titleCs ? 'cs' : 'en'}" class="text-xl font-bold text-slate-900 dark:text-white">${(cs && log.titleCs || log.title).replace(/^V?[\d.]+\s*[—–-]\s*/i, '')}</h3>
                </div>
                ${log.badge ? `<span lang="en" class="text-[10px] font-extrabold uppercase tracking-widest px-2 py-1 rounded bg-slate-900 text-white dark:bg-white dark:text-black">${log.badge}</span>` : ''}
            </div>
            
            <p lang="${cs && log.descriptionCs ? 'cs' : 'en'}" class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-100 dark:bg-white/5 p-3 rounded-xl border border-slate-200 dark:border-white/5">
                ${cs && log.descriptionCs || log.description}
            </p>

            <div class="space-y-4 pt-2">
                ${log.changes.map(section => `
                    <div>
                        <h4 lang="${cs && section.titleCs ? 'cs' : 'en'}" class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                            ${window.SG.helpers.svgIcon(section.type === 'fix' ? 'check' : section.type === 'design' ? 'grid' : 'plus')} ${cs && section.titleCs || section.title}
                        </h4>
                        <ul lang="${cs && section.itemsCs ? 'cs' : 'en'}" class="space-y-2">
                            ${(cs && section.itemsCs || section.items).map(item => `
                                <li class="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
                                    <span class="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 mt-2 shrink-0"></span>
                                    <span class="leading-relaxed">${item}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('<div class="w-full h-px bg-slate-200 dark:bg-white/10 my-6"></div>');
}

