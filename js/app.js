const ICONS = {
  cart: '<circle cx="9.2" cy="19.6" r="1.3"/><circle cx="16.8" cy="19.6" r="1.3"/><path d="M3 4.5h1.8L7.4 15h10.2l2-8H5.6"/>',
  controller: '<rect x="2.5" y="7.5" width="19" height="9.5" rx="4.75"/><path d="M8.2 10.5v3.5"/><path d="M6.5 12.25H10"/><circle cx="15.7" cy="11" r=".9" fill="currentColor" stroke="none"/><circle cx="18" cy="13.6" r=".9" fill="currentColor" stroke="none"/>',
  car: '<path d="M4 16.5v-2a1.8 1.8 0 0 1 1.4-1.8l1-.25 1.2-3.2A2 2 0 0 1 9.5 7.9h5a2 2 0 0 1 1.9 1.35l1.2 3.2 1 .25A1.8 1.8 0 0 1 20 14.5v2"/><path d="M5.4 12.4h13.2"/><circle cx="7.8" cy="16.6" r="1.4"/><circle cx="16.2" cy="16.6" r="1.4"/><path d="M9.2 16.5h5.6"/>',
  home: '<path d="M3.8 10.4 12 3.6l8.2 6.8"/><path d="M5.8 9v11h12.4V9"/><path d="M9.8 20v-5.4h4.4V20"/>',
  cup: '<path d="M5 8.5h11.5v5.6A5.4 5.4 0 0 1 11.1 19.5h-.7A5.4 5.4 0 0 1 5 14.1Z"/><path d="M16.5 9.5H18a2.4 2.4 0 0 1 0 4.8h-1.5"/><path d="M8 3.8v2M11 3.8v2M14 3.8v2"/>',
  sparkle: '<path d="M12 4.5v15"/><path d="M5.5 8.25l13 7.5"/><path d="M18.5 8.25l-13 7.5"/>',
  trash: '<path d="M4.5 7h15"/><path d="M9.5 7V5.2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7"/><path d="M6.5 7l.7 11.6a1.5 1.5 0 0 0 1.5 1.4h6.6a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/><path d="M10 11v5.5M14 11v5.5"/>',
  chart: '<path d="M3.5 20.5h17"/><path d="M6.5 17.5v3"/><path d="M12 11v9.5"/><path d="M17.5 13.5v7"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

function catIcon(cat) {
  if (cat.icon && ICONS[cat.icon]) {
    return `<span class="tx-icon" style="background:${cat.color}1f;color:${cat.color}">${icon(cat.icon)}</span>`;
  }
  return `<span class="tx-icon" style="background:${cat.color}1f">${cat.emoji}</span>`;
}

function catGlyph(cat) {
  if (cat.icon && ICONS[cat.icon]) {
    return `<span class="bar-ic" style="color:${cat.color}">${icon(cat.icon)}</span>`;
  }
  return `<span>${cat.emoji}</span>`;
}

const App = (() => {
  const DEFAULT_CATEGORIES = [
    { id: 'cat-lebensmittel', name: 'Lebensmittel', emoji: '🛒', icon: 'cart', color: '#5c9e52' },
    { id: 'cat-freizeit', name: 'Freizeit', emoji: '🎮', icon: 'controller', color: '#8e6c9e' },
    { id: 'cat-transport', name: 'Transport', emoji: '🚗', icon: 'car', color: '#4f83b0' },
    { id: 'cat-wohnen', name: 'Wohnen', emoji: '🏠', icon: 'home', color: '#c98a2d' },
    { id: 'cat-restaurant', name: 'Restaurant', emoji: '🍔', icon: 'cup', color: '#c05e4e' },
    { id: 'cat-sonstiges', name: 'Sonstiges', emoji: '✦', icon: 'sparkle', color: '#8a8f98' },
  ];

  const state = {
    view: 'home',
    homeMonth: monthKey(new Date()),
    statsMonth: monthKey(new Date()),
    transactions: [],
    categories: [],
    entry: { type: 'expense', amount: '', categoryId: null },
  };

  const $ = (sel) => document.querySelector(sel);

  function monthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  function euro(cents) {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(cents / 100);
  }

  function parseAmount(str) {
    const cleaned = str.replace(',', '.');
    const value = Number.parseFloat(cleaned);
    if (!Number.isFinite(value) || value <= 0) return null;
    return Math.round(value * 100);
  }

  function formatEntryAmount(str) {
    if (!str) return '0 €';
    return `${str} €`;
  }

  function monthLabel(key) {
    const [y, m] = key.split('-').map(Number);
    const d = new Date(y, m - 1, 1);
    return new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' }).format(d);
  }

  function dayLabel(isoDate) {
    const d = new Date(isoDate);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (monthKey(d) === monthKey(today) && d.getDate() === today.getDate()) return 'Heute';
    if (monthKey(d) === monthKey(yesterday) && d.getDate() === yesterday.getDate()) return 'Gestern';
    return new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }).format(d);
  }

  function inMonth(isoDate, key) {
    return isoDate.slice(0, 7) === key;
  }

  function id(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  async function seed() {
    const cats = await DB.all('categories');
    if (cats.length === 0) {
      for (const c of DEFAULT_CATEGORIES) await DB.put('categories', c);
      state.categories = [...DEFAULT_CATEGORIES];
    } else {
      let changed = false;
      const migrated = cats.map((c) => {
        const def = DEFAULT_CATEGORIES.find((d) => d.id === c.id);
        if (def && (c.icon !== def.icon || c.color !== def.color)) {
          changed = true;
          return { ...c, icon: def.icon, color: def.color, emoji: def.emoji };
        }
        return c;
      });
      if (changed) {
        for (const c of migrated) await DB.put('categories', c);
      }
      state.categories = migrated;
    }
    const theme = await DB.get('settings', 'theme');
    applyTheme(theme ? theme.value : 'system');
    const lastCat = await DB.get('settings', 'lastCategory');
    state.entry.categoryId = (lastCat && state.categories.some((c) => c.id === lastCat.value))
      ? lastCat.value
      : state.categories[0].id;
  }

  async function loadTransactions() {
    state.transactions = (await DB.all('transactions'))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  function applyTheme(choice) {
    const dark = choice === 'dark' || (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelectorAll('#theme-segmented button').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeChoice === choice);
    });
  }

  function switchView(name) {
    state.view = name;
    ['home', 'stats', 'settings'].forEach((v) => {
      $(`#view-${v}`).hidden = v !== name;
    });
    document.querySelectorAll('.tab-bar .tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.view === name);
    });
    render();
  }

  function render() {
    renderHome();
    renderStats();
    renderCategoryList();
  }

  function renderHome() {
    const monthTx = state.transactions.filter((t) => inMonth(t.date, state.homeMonth));
    const income = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    $('#home-month-label').textContent = monthLabel(state.homeMonth);
    $('#summary-income').textContent = euro(income);
    $('#summary-expense').textContent = euro(expense);
    const balance = $('#summary-balance');
    balance.textContent = euro(income - expense);
    balance.classList.toggle('income', income - expense >= 0);
    balance.classList.toggle('expense', income - expense < 0);

    const list = $('#tx-list');
    const empty = $('#tx-empty');
    list.innerHTML = '';
    empty.hidden = monthTx.length > 0;
    $('#tx-list-title').hidden = monthTx.length === 0;

    let lastDay = '';
    for (const t of monthTx) {
      const day = t.date.slice(0, 10);
      if (day !== lastDay) {
        lastDay = day;
        const sep = document.createElement('div');
        sep.className = 'tx-day-sep';
        sep.textContent = dayLabel(t.date);
        list.appendChild(sep);
      }
      const cat = state.categories.find((c) => c.id === t.categoryId) || state.categories[0];
      const item = document.createElement('div');
      item.className = 'tx-item';
      item.innerHTML = `
        ${catIcon(cat)}
        <div class="tx-info">
          <div class="tx-name"></div>
          <div class="tx-sub">${cat.name}</div>
        </div>
        <div class="tx-amount ${t.type}"></div>`;
      item.querySelector('.tx-name').textContent = t.note || cat.name;
      item.querySelector('.tx-amount').textContent = t.type === 'income' ? `+ ${euro(t.amount)}` : `- ${euro(t.amount)}`;
      list.appendChild(item);
    }
  }

  function renderStats() {
    const monthTx = state.transactions.filter((t) => t.type === 'expense' && inMonth(t.date, state.statsMonth));
    $('#stats-month-label').textContent = monthLabel(state.statsMonth);
    const total = monthTx.reduce((s, t) => s + t.amount, 0);
    $('#stats-total').textContent = euro(total);

    const sums = new Map();
    for (const t of monthTx) {
      sums.set(t.categoryId, (sums.get(t.categoryId) || 0) + t.amount);
    }
    const rows = [...sums.entries()]
      .map(([catId, amount]) => ({ cat: state.categories.find((c) => c.id === catId), amount }))
      .filter((r) => r.cat)
      .sort((a, b) => b.amount - a.amount);

    const bars = $('#stats-bars');
    bars.innerHTML = '';
    $('#stats-empty').hidden = rows.length > 0;
    $('#stats-total').closest('.stats-total').hidden = rows.length === 0;
    for (const r of rows) {
      const pct = total > 0 ? Math.round((r.amount / total) * 100) : 0;
      const row = document.createElement('div');
      row.className = 'bar-row';
      row.innerHTML = `
        <div class="bar-head"><span class="bar-name">${catGlyph(r.cat)} ${r.cat.name}</span><span class="bar-value">${euro(r.amount)} · ${pct}%</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${r.cat.color}"></div></div>`;
      bars.appendChild(row);
    }
  }

  function renderCategoryList() {
    const wrap = $('#category-list');
    wrap.innerHTML = '';
    for (const c of state.categories) {
      const row = document.createElement('div');
      row.className = 'category-row';
      row.innerHTML = `
        ${catIcon(c)}
        <div class="tx-info"><div class="tx-name">${c.name}</div></div>`;
      const del = document.createElement('button');
      del.className = 'category-delete';
      del.innerHTML = `${icon('trash')}<span>Löschen</span>`;
      del.addEventListener('click', () => removeCategory(c.id));
      row.appendChild(del);
      wrap.appendChild(row);
    }
    const chips = $('#category-chips');
    chips.innerHTML = '';
    for (const c of state.categories) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip' + (c.id === state.entry.categoryId ? ' selected' : '');
      chip.innerHTML = `<span class="chip-icon" style="background:${c.color}1f;color:${c.color}">${c.icon && ICONS[c.icon] ? icon(c.icon) : c.emoji}</span><span>${c.name}</span>`;
      chip.addEventListener('click', () => {
        state.entry.categoryId = c.id;
        renderChipsSelection();
        DB.put('settings', { key: 'lastCategory', value: c.id });
      });
      chips.appendChild(chip);
    }
  }

  function renderChipsSelection() {
    document.querySelectorAll('#category-chips .chip').forEach((chip, i) => {
      chip.classList.toggle('selected', state.categories[i].id === state.entry.categoryId);
    });
  }

  async function removeCategory(catId) {
    const used = state.transactions.some((t) => t.categoryId === catId);
    if (used) {
      toast('Kategorie wird noch in Buchungen verwendet');
      return;
    }
    await DB.delete('categories', catId);
    state.categories = state.categories.filter((c) => c.id !== catId);
    if (state.entry.categoryId === catId) state.entry.categoryId = state.categories[0]?.id ?? null;
    renderCategoryList();
  }

  function openSheet() {
    state.entry = { type: 'expense', amount: '', categoryId: state.entry.categoryId || state.categories[0]?.id };
    $('#amount-display').textContent = formatEntryAmount('');
    $('#amount-display').classList.remove('over-limit');
    $('#note-input').value = '';
    updateTypeSegmented();
    updateSaveButton();
    renderChipsSelection();
    const backdrop = $('#sheet-backdrop');
    const sheet = $('#entry-sheet');
    backdrop.hidden = false;
    sheet.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add('visible');
      sheet.classList.add('visible');
    });
  }

  function closeSheet() {
    const backdrop = $('#sheet-backdrop');
    const sheet = $('#entry-sheet');
    backdrop.classList.remove('visible');
    sheet.classList.remove('visible');
    setTimeout(() => {
      backdrop.hidden = true;
      sheet.hidden = true;
    }, 280);
  }

  function updateTypeSegmented() {
    document.querySelectorAll('#type-segmented button').forEach((b) => {
      b.classList.toggle('active', b.dataset.type === state.entry.type);
    });
  }

  function updateSaveButton() {
    $('#save-entry').disabled = parseAmount(state.entry.amount) === null;
  }

  function pressKey(key) {
    let a = state.entry.amount;
    if (key === 'del') {
      a = a.slice(0, -1);
    } else if (key === 'dot') {
      if (!a.includes(',')) a = a === '' ? '0,' : a + ',';
    } else {
      if (a.replace(/[.,]/g, '').length >= 9) return;
      a += key;
    }
    state.entry.amount = a;
    const display = $('#amount-display');
    display.textContent = formatEntryAmount(a);
    const cents = parseAmount(a);
    display.classList.toggle('over-limit', cents !== null && cents > 100000000);
    updateSaveButton();
  }

  async function saveEntry() {
    const amount = parseAmount(state.entry.amount);
    if (amount === null) return;
    const entry = {
      id: id('tx'),
      type: state.entry.type,
      amount,
      categoryId: state.entry.categoryId,
      note: $('#note-input').value.trim(),
      date: new Date().toISOString(),
    };
    await DB.put('transactions', entry);
    await loadTransactions();
    closeSheet();
    render();
    toast(state.entry.type === 'expense' ? 'Ausgabe gespeichert' : 'Einnahme gespeichert');
  }

  async function addCategory(event) {
    event.preventDefault();
    const name = $('#category-name').value.trim();
    const emoji = $('#category-emoji').value.trim() || '✦';
    if (!name) return;
    const palette = ['#5c9e52', '#8e6c9e', '#4f83b0', '#c98a2d', '#c05e4e', '#7d8597', '#3f8f8a', '#b0648a'];
    const color = palette[state.categories.length % palette.length];
    const cat = { id: id('cat'), name, emoji, color };
    await DB.put('categories', cat);
    state.categories.push(cat);
    $('#category-name').value = '';
    $('#category-emoji').value = '';
    renderCategoryList();
    toast('Kategorie hinzugefügt');
  }

  async function resetData() {
    if (!window.confirm('Wirklich alle Daten löschen? Das kann nicht rückgängig gemacht werden.')) return;
    await DB.clear('transactions');
    await DB.clear('categories');
    await DB.clear('settings');
    await seed();
    await loadTransactions();
    render();
    toast('Alle Daten gelöscht');
  }

  let toastTimer = null;
  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('visible');
      setTimeout(() => { el.hidden = true; }, 250);
    }, 1800);
  }

  function shiftMonth(current, delta) {
    const [y, m] = current.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return monthKey(d);
  }

  function bindEvents() {
    document.querySelectorAll('.tab-bar .tab').forEach((t) => {
      t.addEventListener('click', () => switchView(t.dataset.view));
    });
    $('#fab-add').addEventListener('click', openSheet);
    $('#sheet-backdrop').addEventListener('click', closeSheet);

    $('#home-prev-month').addEventListener('click', () => {
      state.homeMonth = shiftMonth(state.homeMonth, -1);
      renderHome();
    });
    $('#home-next-month').addEventListener('click', () => {
      state.homeMonth = shiftMonth(state.homeMonth, 1);
      renderHome();
    });
    $('#stats-prev-month').addEventListener('click', () => {
      state.statsMonth = shiftMonth(state.statsMonth, -1);
      renderStats();
    });
    $('#stats-next-month').addEventListener('click', () => {
      state.statsMonth = shiftMonth(state.statsMonth, 1);
      renderStats();
    });

    document.querySelectorAll('#type-segmented button').forEach((b) => {
      b.addEventListener('click', () => {
        state.entry.type = b.dataset.type;
        updateTypeSegmented();
      });
    });

    document.querySelectorAll('.numpad button').forEach((b) => {
      b.addEventListener('click', () => pressKey(b.dataset.key));
    });
    $('#save-entry').addEventListener('click', saveEntry);

    document.querySelectorAll('#theme-segmented button').forEach((b) => {
      b.addEventListener('click', () => {
        DB.put('settings', { key: 'theme', value: b.dataset.themeChoice });
        applyTheme(b.dataset.themeChoice);
      });
    });

    $('#category-form').addEventListener('submit', addCategory);
    $('#reset-data').addEventListener('click', resetData);

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      DB.get('settings', 'theme').then((t) => applyTheme(t ? t.value : 'system'));
    });
  }

  async function init() {
    await seed();
    await loadTransactions();
    bindEvents();
    switchView('home');
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
