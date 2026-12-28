import { bindCommands } from './core/commands.js';
import { comparison } from './features/comparison.js';
import { initUpdatesModal } from './features/updates.js';
import * as components from './shared/components.js';
import * as overlays from './shared/overlays.js';
import { hydrateIcons, icon, itemIcon } from './shared/icons.js';

export function boot(SG) {
    try {
        if (![window.supplements, window.supplementProducts, window.supplementBrands].every(Array.isArray)
            || !window.uiTranslations?.cs || !window.uiTranslations?.en) throw new Error('Missing local data');
        SG.ui = Object.freeze({ ...components, ...overlays, icon, itemIcon });
        SG.compare = comparison(SG);
        SG.renderCompareBar = SG.compare.renderCompareBar;
        hydrateIcons(document);
        bindCommands(SG);
        initUpdatesModal();
        SG.init();
    } catch (error) {
        console.error('Supplement Guide could not start', error);
        const grid = document.getElementById('catalog-grid');
        grid.classList.remove('hidden');
        const lang = SG.state?.lang || document.documentElement.lang;
        document.documentElement.lang = lang;
        grid.textContent = lang === 'cs' ? 'Knihovnu nelze načíst. Obnov stránku.' : 'Could not load the library. Reload the page.';
    }
}
