import { icon, itemIcon } from './icons.js';

export function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}

export function button(action, id, symbol, label, { pressed, disabled, primary, text } = {}) {
    const classes = ['sg-icon-action', primary && 'sg-icon-action--primary', pressed && 'is-active', text && 'sg-add-plan-button'];
    return `<button type="button" class="${classes.filter(Boolean).join(' ')}"
        data-action="${escapeText(action)}" data-id="${escapeText(id)}"
        aria-label="${escapeText(label)}" title="${escapeText(label)}"
        ${pressed === undefined ? '' : 'aria-pressed="' + Boolean(pressed) + '"'} ${disabled ? 'disabled' : ''}>
        ${icon(symbol)}${text ? escapeText(text) : ''}</button>`;
}

export function stepper(id, name, servings, lang, t, compact = false) {
    const minus = button('decrease', id, 'minus', t.decreaseServing + ' · ' + name, { disabled: servings <= 0.25 });
    const plus = button('increase', id, 'plus', t.increaseServing + ' · ' + name, { disabled: servings >= 10 });
    const remove = button('removeProduct', id, 'close', t.removeStack + ' · ' + name);
    const value = servings.toLocaleString(lang);
    return `<div class="sg-serving-stepper">${minus}<output>${value}×</output>${plus}${compact ? remove : ''}</div>`;
}

export function ingredientCard(item, state, t) {
    const { id, category } = item;
    const name = item.name[state.lang] || item.name.cs;
    const active = state.stack.includes(id);
    const compare = button('compare', id, 'compare', t.compareBtn + ' · ' + name, { pressed: state.compareList.includes(id) });
    const toggle = button('toggle', id, active ? 'check' : 'plus', (active ? t.removeStack : t.addStack) + ' · ' + name,
        { primary: true, pressed: active });
    const desc = item.reviewStatus === 'reviewed' && item.description;
    const detail = t.detail || (state.lang === 'cs' ? 'Detail' : 'Details');
    const symbol = itemIcon(item);
    return `<article class="sg-ingredient-card" data-tone="${symbol}">
        <button type="button" class="sg-ingredient-card__main" data-action="detail" data-id="${Number(id)}">
            <span class="sg-card-topline">
                <span class="sg-ingredient-icon">${icon(symbol)}</span>
                <span class="sg-category-pill">${escapeText(t.cats[category] || category)}</span>
            </span>
            <span class="sg-ingredient-card__name">${escapeText(name)}</span>
            ${desc ? '<span class="sg-ingredient-card__description">' + escapeText(desc[state.lang] || desc.cs) + '</span>' : ''}
            <span class="sg-card-link">${escapeText(detail)} ${icon('right')}</span>
        </button>
        <div class="sg-card-actions">${compare}${toggle}</div>
    </article>`;
}

// Retain live controls, focus and open disclosures for cards whose contents did not change.
const markup = new WeakMap();
export function reconcile(grid, records, render) {
    const existing = new Map(Array.from(grid.children, el => [el.dataset.record, el]));
    const template = document.createElement('template');
    let cursor = grid.firstElementChild;
    for (const record of records) {
        const key = String(record.id);
        const html = render(record);
        let card = existing.get(key);
        if (!card || markup.get(card) !== html) {
            template.innerHTML = html;
            const next = template.content.firstElementChild;
            next.dataset.record = key;
            if (card?.querySelector('details[open]')) next.querySelector('details').open = true;
            if (card === cursor) {
                cursor = card.nextElementSibling;
                card.remove();
            } else card?.remove();
            card = next;
            markup.set(card, html);
        }
        if (card !== cursor) grid.insertBefore(card, cursor);
        else cursor = cursor.nextElementSibling;
        existing.delete(key);
    }
    for (const stale of existing.values()) stale.remove();
}
