export function bindCommands(SG) {
    const commands = {
        home: () => {
            window.scrollTo({ top: 0 });
            document.getElementById('home-top')?.focus({ preventScroll: true });
        },
        clearStack: SG.actions.clearStack,
        saveStackProfile: SG.storage.saveStackProfile,
        exportStackText: SG.exporter.exportStackText,
        copyStackToClipboard: SG.exporter.copyStackToClipboard,
        shareStack: SG.storage.shareStack,
        exportStackJSON: () => SG.storage.exportStackJSON(false),
        triggerImportJSON: SG.storage.triggerImportJSON,
        closeModal: SG.modal.closeModal,
        detail: SG.modal.openModal,
        toggle: SG.actions.toggleItem,
        compare: SG.compare.toggleCompare,
        compareProduct: SG.compare.toggleCompare,
        openCompare: SG.compare.openCompareModal,
        clearCompare: SG.compare.clearCompare,
        addProduct: SG.products.addToStack,
        removeProduct: SG.products.removeFromStack,
        increase: id => SG.products.changeServings(id, 0.25),
        decrease: id => SG.products.changeServings(id, -0.25)
    };
    document.addEventListener('click', async event => {
        const control = event.target.closest('button[data-action]');
        if (!control || control.disabled) return;
        const { action, id } = control.dataset;
        if (!Object.hasOwn(commands, action)) return;
        const group = control.closest('#catalog-grid, #product-grid, #product-stack-list');
        const focused = control === document.activeElement;
        try {
            await commands[action](id);
            if (group && focused && !control.isConnected) {
                const controls = [...group.querySelectorAll('button[data-action]:enabled')].filter(el => el.dataset.id === id);
                const next = controls.find(el => el.dataset.action === action) || controls.at(-1) || SG.dom.searchInput;
                next.focus({ preventScroll: true });
            }
        } catch (error) {
            console.error('Supplement Guide command failed', action, error);
            SG.helpers.showToast(SG.state.lang === 'cs' ? 'Akci se nepodařilo dokončit.' : 'Could not complete the action.', 'warn');
        }
    });
}
