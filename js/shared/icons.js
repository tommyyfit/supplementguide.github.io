// Geometry is always local. Callers cannot supply paths, SVG attributes or HTML.
export const paths = Object.freeze({
    pill: 'M4.5 11.5 11.5 4.5a5.66 5.66 0 0 1 8 8l-7 7a5.66 5.66 0 1 1-8-8ZM8 8l8 8',
    strength: 'M2 10v4m20-4v4M7 12h10M4 7h3v10H4zM17 7h3v10h-3z',
    bolt: 'M13 2 4 14h7l-1 8 10-12h-7z',
    shield: 'M12 3 4 6v5q0 7 8 11 8-4 8-11V6ZM9 12l2 2 4-4',
    moon: 'M21 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 11 11Z',
    sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
    drop: 'M12 3C8 9 5 12 5 15a7 7 0 0 0 14 0c0-3-3-6-7-12ZM9 15q0 2 2 3',
    brain: 'M12 6a3 3 0 0 0-6 0v1a4 4 0 0 0-2 6 4 4 0 0 0 2 5 3 3 0 0 0 6 0Zm0 0a3 3 0 0 1 6 0v1a4 4 0 0 1 2 6 4 4 0 0 1-2 5 3 3 0 0 1-6 0M6 7l1 2m11-2-1 2M8 14l-2 1m10-1 2 1',
    check: 'm5 12 4 4L19 6',
    info: 'M12 11v5m0-8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    alert: 'M12 3 2 20h20ZM12 9v5m0 3h.01',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    list: 'M4 5h.2M4 12h.2M4 19h.2M9 5h11M9 12h11M9 19h11',
    clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    close: 'M6 6l12 12M6 18 18 6',
    compare: 'M3 7h17l-4-4m4 4-4 4M21 17H4l4-4m-4 4 4 4',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    settings: 'M9 5l1-2h4l1 2 2 1 2-.2 2 3.4-1.4 1.7v2.2l1.4 1.7-2 3.4-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2-2-3.4 1.4-1.7v-2.2L3 9.2l2-3.4 2 .2ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    stack: 'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
    box: 'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
    trash: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
    save: 'M4 3h12l5 5v13H3V3ZM8 3v6h7V3M7 21v-7h10v7',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    upload: 'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
    copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
    share: 'M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm14-7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 11l8-5M8 13l8 5',
    file: 'M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6m-6 4h6',
    down: 'm6 9 6 6 6-6',
    up: 'M12 20V4m-7 7 7-7 7 7',
    right: 'm9 6 6 6-6 6',
    external: 'M10 5H4v15h15v-6M14 4h6v6m0-6L10 14',
    link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
    flask: 'M9 3h6m-5 0v6L3 20q0 1 2 1h14q2 0 2-1L14 9V3M7 14h10',
    bottle: 'M7 3h10v4H7zM9 7 6 11v10h12V11l-3-4M6 13h12M6 18h12',
    leaf: 'M6 18C-2 6 14 6 21 3c0 11-2 20-15 15ZM3 21l12-12',
    scoop: 'M3 8h12v4a6 6 0 0 1-12 0ZM15 10l6-3M5 5q4-3 8 0',
    molecule: 'M3 8l6-3 6 3v7l-6 3-6-3ZM15 8l5-3m-5 10 5 3M9 18v3M6 10l3-1.5',
    book: 'M12 6Q8 3 3 4v15q5-1 9 2 4-3 9-2V4q-5-1-9 2v15',
    bell: 'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3ZM10 20q2 2 4 0',
    lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3'
});

const categories = Object.freeze({
    Síla: 'strength', Zdraví: 'shield', Spánek: 'moon', Energie: 'bolt', Nootropika: 'brain',
    Výkon: 'bolt', Hydratace: 'drop', Bílkoviny: 'scoop', Trávení: 'leaf', Soustředění: 'brain',
    Regenerace: 'clock', Výživa: 'bottle'
});
const ingredients = Object.freeze({
    1: 'strength', 2: 'scoop', 3: 'bottle', 4: 'molecule', 5: 'flask', 6: 'pill',
    7: 'molecule', 8: 'strength', 9: 'flask', 10: 'drop', 12: 'scoop', 14: 'leaf',
    18: 'leaf', 19: 'leaf', 20: 'drop', 22: 'leaf', 23: 'leaf', 26: 'drop', 27: 'sun',
    29: 'bottle', 30: 'leaf', 32: 'scoop', 34: 'leaf', 36: 'pill', 43: 'leaf', 44: 'leaf'
});

export function itemIcon(item) {
    return ingredients[Number(item.id)] ?? (Object.hasOwn(categories, item.category) ? categories[item.category] : 'pill');
}

export function icon(name, size = 20) {
    if (typeof name !== 'string' || !Object.hasOwn(paths, name)) throw new TypeError('Unknown icon');
    if (!Number.isInteger(size) || size < 12 || size > 96) throw new RangeError('Invalid icon size');
    return `<svg class="sg-line-icon" data-symbol="${name}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${paths[name]}"/></svg>`;
}

export function hydrateIcons(root) {
    for (const host of root.querySelectorAll('[data-icon]')) host.innerHTML = icon(host.dataset.icon);
}
