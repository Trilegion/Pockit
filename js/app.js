const App = (() => {
  const APP_VERSION = '1.1.0';
  const CURRENCIES = ['EUR', 'USD', 'CHF', 'GBP'];
  const PALETTE = ['#5c9e52', '#8e6c9e', '#4f83b0', '#c98a2d', '#c05e4e', '#7d8597', '#3f8f8a', '#b0648a'];
  const PAGE_SIZE = 50;
  const MAX_AMOUNT_CENTS = 100000000;

  const ICONS = {
    cart: '<circle cx="9.2" cy="19.6" r="1.3"/><circle cx="16.8" cy="19.6" r="1.3"/><path d="M3 4.5h1.8L7.4 15h10.2l2-8H5.6"/>',
    controller: '<rect x="2.5" y="7.5" width="19" height="9.5" rx="4.75"/><path d="M8.2 10.5v3.5"/><path d="M6.5 12.25H10"/><circle cx="15.7" cy="11" r=".9" fill="currentColor" stroke="none"/><circle cx="18" cy="13.6" r=".9" fill="currentColor" stroke="none"/>',
    car: '<path d="M4 16.5v-2a1.8 1.8 0 0 1 1.4-1.8l1-.25 1.2-3.2A2 2 0 0 1 9.5 7.9h5a2 2 0 0 1 1.9 1.35l1.2 3.2 1 .25A1.8 1.8 0 0 1 20 14.5v2"/><path d="M5.4 12.4h13.2"/><circle cx="7.8" cy="16.6" r="1.4"/><circle cx="16.2" cy="16.6" r="1.4"/><path d="M9.2 16.5h5.6"/>',
    home: '<path d="M3.8 10.4 12 3.6l8.2 6.8"/><path d="M5.8 9v11h12.4V9"/><path d="M9.8 20v-5.4h4.4V20"/>',
    cup: '<path d="M5 8.5h11.5v5.6A5.4 5.4 0 0 1 11.1 19.5h-.7A5.4 5.4 0 0 1 5 14.1Z"/><path d="M16.5 9.5H18a2.4 2.4 0 0 1 0 4.8h-1.5"/><path d="M8 3.8v2M11 3.8v2M14 3.8v2"/>',
    sparkle: '<path d="M12 4.5v15"/><path d="M5.5 8.25l13 7.5"/><path d="M18.5 8.25l-13 7.5"/>',
    briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5"/><path d="M3.5 12.5h17"/>',
    plus: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.5v7M8.5 12h7"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9.5 7V5.2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7"/><path d="M6.5 7l.7 11.6a1.5 1.5 0 0 0 1.5 1.4h6.6a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/><path d="M10 11v5.5M14 11v5.5"/>',
    repeat: '<path d="M17 3.5 20.5 7 17 10.5"/><path d="M20.5 7H8A4.5 4.5 0 0 0 3.5 11.5v1"/><path d="M7 20.5 3.5 17 7 13.5"/><path d="M3.5 17H16a4.5 4.5 0 0 0 4.5-4.5v-1"/>',
    chart: '<path d="M3.5 20.5h17"/><path d="M6.5 17.5v3"/><path d="M12 11v9.5"/><path d="M17.5 13.5v7"/>',
    pencil: '<path d="M4 20l.9-3.6L16.4 4.9a1.7 1.7 0 0 1 2.4 0l.3.3a1.7 1.7 0 0 1 0 2.4L7.6 19.1 4 20Z"/>',
  };

  const DEFAULT_CATEGORIES = [
    { id: 'cat-lebensmittel', key: 'cat.lebensmittel', emoji: '🛒', icon: 'cart', color: '#5c9e52', kind: 'expense' },
    { id: 'cat-freizeit', key: 'cat.freizeit', emoji: '🎮', icon: 'controller', color: '#8e6c9e', kind: 'expense' },
    { id: 'cat-transport', key: 'cat.transport', emoji: '🚗', icon: 'car', color: '#4f83b0', kind: 'expense' },
    { id: 'cat-wohnen', key: 'cat.wohnen', emoji: '🏠', icon: 'home', color: '#c98a2d', kind: 'expense' },
    { id: 'cat-restaurant', key: 'cat.restaurant', emoji: '🍔', icon: 'cup', color: '#c05e4e', kind: 'expense' },
    { id: 'cat-sonstiges', key: 'cat.sonstiges', emoji: '✦', icon: 'sparkle', color: '#8a8f98', kind: 'both' },
    { id: 'cat-gehalt', key: 'cat.gehalt', emoji: '💼', icon: 'briefcase', color: '#4cb782', kind: 'income' },
    { id: 'cat-einnahmen-sonstige', key: 'cat.sonstigeEinnahmen', emoji: '➕', icon: 'plus', color: '#7d8597', kind: 'income' },
  ];

  const state = {
    view: 'home',
    homeMonth: Util.monthKey(new Date()),
    statsMonth: Util.monthKey(new Date()),
    statsYear: new Date().getFullYear(),
    statsMode: 'month',
    grouping: 'day',
    txFilter: 'all',
    search: '',
    renderLimit: PAGE_SIZE,
    transactions: [],
    categories: [],
    recurrents: [],
    entry: { type: 'expense', amount: '', categoryId: null, note: '', date: '', method: '' },
    editingId: null,
    previousEntry: null,
    saving: false,
    editingCatId: null,
    settings: { theme: 'system', lang: 'system', currency: 'EUR', weekStart: 1, pinHash: '', onboarded: false },
    swRegistration: null,
    locked: false,
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  function lang() {
    if (state.settings.lang === 'de' || state.settings.lang === 'en') return state.settings.lang;
    return (navigator.language || 'de').toLowerCase().startsWith('en') ? 'en' : 'de';
  }

  function t(key, vars) {
    return I18N.t(lang(), key, vars);
  }

  function locale() {
    return lang() === 'en' ? 'en-US' : 'de-DE';
  }

  function money(cents) {
    return Util.money(cents, state.settings.currency, locale());
  }

  function catName(cat) {
    return cat.key ? t(cat.key) : cat.name;
  }

  function id(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch { }
    }
  }

  function fallbackHash(text) {
    let h1 = 0xdeadbeef ^ text.length;
    let h2 = 0x41c6ce57 ^ text.length;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return `f:${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
  }

  async function sha256(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return `s:${[...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
    }
    return fallbackHash(text);
  }

  async function pinHashes(pin) {
    const salted = `pockit-${pin}`;
    const hashes = [fallbackHash(salted)];
    if (window.crypto && crypto.subtle) {
      hashes.unshift(await sha256(salted));
    }
    return hashes;
  }

  async function getSetting(key, fallback) {
    const row = await DB.get('settings', key);
    return row ? row.value : fallback;
  }

  function setSettingLocal(key, value) {
    state.settings[key] = value;
    DB.put('settings', { key, value });
  }

  function applyTheme() {
    const choice = state.settings.theme;
    const dark = choice === 'dark' || (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $$('#theme-segmented button').forEach((b) => b.classList.toggle('active', b.dataset.themeChoice === choice));
  }

  function applyI18n() {
    document.documentElement.lang = lang();
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    $$('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $$('#lang-segmented button').forEach((b) => b.classList.toggle('active', b.dataset.langChoice === state.settings.lang));
  }

  async function seedCategories() {
    const existing = await DB.all('categories');
    const byId = new Map(existing.map((c) => [c.id, c]));
    const merged = [];
    for (const def of DEFAULT_CATEGORIES) {
      const current = byId.get(def.id);
      const name = current && !current.key ? current.name : t(def.key);
      const cat = { ...def, name };
      delete cat.key;
      if (current) {
        cat.budget = current.budget || 0;
        cat.order = current.order ?? merged.length;
        if (current.icon !== def.icon || current.color !== def.color || current.kind !== def.kind || current.name !== name) {
          Object.assign(cat, { icon: def.icon, color: def.color, emoji: def.emoji, kind: def.kind, name });
        } else {
          Object.assign(cat, { name: current.name });
        }
      } else {
        cat.order = merged.length;
      }
      if (!current || JSON.stringify(current) !== JSON.stringify(cat)) {
        await DB.put('categories', cat);
      }
      merged.push(cat);
      byId.delete(def.id);
    }
    for (const rest of byId.values()) {
      merged.push({ ...rest, order: rest.order ?? 999, budget: rest.budget || 0 });
    }
    state.categories = merged.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  }

  function periodKey(date) {
    return Util.monthKey(date);
  }

  async function materializeRecurring() {
    const now = new Date();
    const currentMonth = Util.monthKey(now);
    let created = false;
    for (const r of state.recurrents) {
      if (!r.active) continue;
      let month = r.startMonth || currentMonth;
      while (month <= currentMonth) {
        const [y, m] = month.split('-').map(Number);
        const day = Math.min(r.day, Util.daysInMonth(y, m - 1));
        const date = new Date(y, m - 1, day, 12, 0, 0);
        if (date.getTime() <= now.getTime()) {
          const exists = state.transactions.some((tx) => tx.recurrentId === r.id && tx.period === month);
          if (!exists) {
            const cat = state.categories.find((c) => c.id === r.categoryId) || state.categories.find((c) => c.id === 'cat-sonstiges');
            const tx = {
              id: id('tx'),
              recurrentId: r.id,
              period: month,
              type: r.type,
              amount: r.amount,
              categoryId: cat ? cat.id : null,
              note: r.name,
              date: date.toISOString(),
              method: '',
            };
            await DB.put('transactions', tx);
            state.transactions.push(tx);
            created = true;
          }
        }
        month = Util.shiftMonth(month, 1);
      }
    }
    if (created) {
      state.transactions.sort((a, b) => (a.date < b.date ? 1 : -1));
    }
  }

  async function loadAll() {
    const [theme, settingLang, currency, weekStart, pinHash, onboarded, lastCat] = await Promise.all([
      getSetting('theme', 'system'),
      getSetting('lang', 'system'),
      getSetting('currency', 'EUR'),
      getSetting('weekStart', 1),
      getSetting('pinHash', ''),
      getSetting('onboarded', false),
      getSetting('lastCategory', null),
    ]);
    state.settings = { theme, lang: settingLang, currency, weekStart, pinHash, onboarded };
    await seedCategories();
    state.recurrents = (await DB.all('recurrents')).sort((a, b) => a.day - b.day);
    state.transactions = (await DB.all('transactions')).sort((a, b) => (a.date < b.date ? 1 : -1));
    await materializeRecurring();
    const valid = state.categories.some((c) => c.id === lastCat);
    state.entry.categoryId = valid ? lastCat : state.categories[0]?.id ?? null;
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('sw.js').then((reg) => {
      state.swRegistration = reg;
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            $('#update-banner').hidden = false;
            $('#update-reload').onclick = () => {
              newWorker.postMessage('SKIP_WAITING');
              navigator.serviceWorker.addEventListener('controllerchange', () => location.reload());
            };
          }
        });
      });
    }).catch(() => { });
  }

  function switchView(name) {
    state.view = name;
    ['home', 'stats', 'settings'].forEach((v) => {
      $(`#view-${v}`).hidden = v !== name;
    });
    $$('.tab-bar .tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.view === name));
    render();
  }

  function render() {
    renderHome();
    renderStats();
    renderCategoryList();
    renderRecurringList();
    renderSecurityStatus();
  }

  function visibleTransactions() {
    const q = state.search.trim().toLowerCase();
    return state.transactions.filter((tx) => {
      if (state.txFilter !== 'all' && tx.type !== state.txFilter) return false;
      if (!q) return true;
      const cat = state.categories.find((c) => c.id === tx.categoryId);
      return (tx.note || '').toLowerCase().includes(q) || (cat ? catName(cat).toLowerCase().includes(q) : false);
    });
  }

  function groupHeaderLabel(key, mode) {
    if (mode === 'week') return Util.weekRangeLabel(key, locale());
    if (mode === 'month') return Util.monthLabel(key, locale());
    const marker = Util.dayMarker(`${key}T12:00:00`);
    return marker ? t(`group.${marker}`) : Util.dateLabel(`${key}T12:00:00`, locale());
  }

  function renderHome() {
    const now = new Date();
    const monthTx = state.transactions.filter((tx) => tx.date.slice(0, 7) === state.homeMonth);
    const income = monthTx.filter((tx) => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
    const expense = monthTx.filter((tx) => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);

    $('#home-month-label').textContent = Util.monthLabel(state.homeMonth, locale());
    $('#summary-income').textContent = money(income);
    $('#summary-expense').textContent = money(expense);
    const balance = $('#summary-balance');
    balance.textContent = money(income - expense);
    balance.classList.toggle('income', income - expense >= 0);
    balance.classList.toggle('expense', income - expense < 0);

    const budgets = state.categories.filter((c) => (c.budget || 0) > 0);
    const budgetLine = $('#budget-line');
    if (budgets.length > 0) {
      const totalBudget = budgets.reduce((s, c) => s + c.budget, 0);
      const pct = Math.min(100, Math.round((expense / totalBudget) * 100));
      budgetLine.hidden = false;
      $('#budget-label').textContent = `${t('home.budgetTitle')}: ${pct}%`;
      $('#budget-fill').style.width = `${pct}%`;
      $('#budget-fill').style.background = expense > totalBudget ? 'var(--expense)' : 'var(--accent)';
    } else {
      budgetLine.hidden = true;
    }

    const trendBars = $('#trend-bars');
    trendBars.innerHTML = '';
    const months = [];
    for (let i = 5; i >= 0; i--) months.push(Util.shiftMonth(Util.monthKey(now), -i));
    const trend = months.map((m) => state.transactions
      .filter((tx) => tx.type === 'expense' && tx.date.slice(0, 7) === m)
      .reduce((s, tx) => s + tx.amount, 0));
    const max = Math.max(...trend, 1);
    trend.forEach((value, i) => {
      const col = document.createElement('div');
      col.className = 'spark-col';
      const [y, m] = months[i].split('-').map(Number);
      const label = new Intl.DateTimeFormat(locale(), { month: 'short' }).format(new Date(y, m - 1, 1));
      col.innerHTML = `<div class="spark-bar" style="height:${Math.max(4, Math.round((value / max) * 64))}px"></div><span class="spark-label">${label}</span>`;
      trendBars.appendChild(col);
    });

    const counts = new Map();
    for (const tx of state.transactions) {
      if (tx.type !== 'expense') continue;
      counts.set(tx.categoryId, (counts.get(tx.categoryId) || 0) + 1);
    }
    const top = [...counts.entries()]
      .map(([catId, count]) => ({ cat: state.categories.find((c) => c.id === catId), count }))
      .filter((r) => r.cat && r.cat.kind !== 'income')
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
    const shortcuts = $('#shortcut-row');
    shortcuts.innerHTML = '';
    shortcuts.hidden = top.length === 0;
    for (const r of top) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shortcut';
      btn.innerHTML = `${catIcon(r.cat)}<span>${catName(r.cat)}</span>`;
      btn.addEventListener('click', () => openSheet({ categoryId: r.cat.id }));
      shortcuts.appendChild(btn);
    }

    renderTxList();
  }

  function renderTxList() {
    const list = $('#tx-list');
    const empty = $('#tx-empty');
    list.innerHTML = '';
    const items = visibleTransactions();
    const shown = items.slice(0, state.renderLimit);
    empty.hidden = items.length > 0;
    $('#tx-more').hidden = items.length <= state.renderLimit;
    $('#tx-more').textContent = t('list.more');
    $('#home-list-title').textContent = t('home.listTitle');
    $('#tx-empty-text').textContent = t('empty.home');
    $('#tx-empty-hint').textContent = t('empty.homeHint');

    let lastKey = '';
    for (const tx of shown) {
      const key = Util.groupKey(new Date(tx.date), state.grouping, state.settings.weekStart);
      if (key !== lastKey) {
        lastKey = key;
        const sep = document.createElement('div');
        sep.className = 'tx-day-sep';
        sep.textContent = groupHeaderLabel(key, state.grouping);
        list.appendChild(sep);
      }
      list.appendChild(buildTxRow(tx));
    }
  }

  function buildTxRow(tx) {
    const cat = state.categories.find((c) => c.id === tx.categoryId) || state.categories.find((c) => c.id === 'cat-sonstiges');
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'tx-item';
    const sub = tx.method ? `${catName(cat)} · ${t(`method.${tx.method}`)}` : catName(cat);
    const amountText = tx.type === 'income' ? `+ ${money(tx.amount)}` : `- ${money(tx.amount)}`;
    item.innerHTML = `
      ${catIcon(cat)}
      <span class="tx-info">
        <span class="tx-name"></span>
        <span class="tx-sub">${sub}${tx.recurrentId ? ` · ${t('tx.recurring')}` : ''}</span>
      </span>
      <span class="tx-amount ${tx.type}"></span>`;
    item.querySelector('.tx-name').textContent = tx.note || catName(cat);
    item.querySelector('.tx-amount').textContent = amountText;
    item.setAttribute('aria-label', `${tx.note || catName(cat)}, ${amountText}`);
    item.addEventListener('click', () => openSheet({ editTx: tx }));
    return item;
  }

  function renderStats() {
    const mode = state.statsMode;
    $('#stats-mode-label').textContent = t('stats.title');
    $$('#stats-mode button').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));

    const expenseBars = $('#stats-expense-bars');
    const incomeSection = $('#stats-income-section');
    const incomeBars = $('#stats-income-bars');
    expenseBars.innerHTML = '';
    incomeBars.innerHTML = '';
    $('#stats-empty').hidden = true;

    if (mode === 'month') {
      $('#stats-period-label').textContent = Util.monthLabel(state.statsMonth, locale());
      const monthTx = state.transactions.filter((tx) => tx.date.slice(0, 7) === state.statsMonth);
      const expenses = monthTx.filter((tx) => tx.type === 'expense');
      const total = expenses.reduce((s, tx) => s + tx.amount, 0);
      const incomeTotal = monthTx.filter((tx) => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
      $('#stats-total').textContent = money(total);
      const [y, m] = state.statsMonth.split('-').map(Number);
      const now = new Date();
      const isCurrent = state.statsMonth === Util.monthKey(now);
      const days = isCurrent ? now.getDate() : Util.daysInMonth(y, m - 1);
      $('#stats-avg-label').textContent = t('stats.avgDay');
      $('#stats-avg').textContent = money(Math.round(total / days));
      const biggest = expenses.reduce((a, b) => (a && a.amount >= b.amount ? a : b), null);
      $('#stats-biggest-row').hidden = !biggest;
      if (biggest) $('#stats-biggest').textContent = money(biggest.amount);

      renderCategoryBars(expenseBars, expenses, total, true);
      incomeSection.hidden = incomeTotal === 0;
      if (incomeTotal > 0) {
        $('#stats-income-total').textContent = money(incomeTotal);
        const incomes = monthTx.filter((tx) => tx.type === 'income');
        renderCategoryBars(incomeBars, incomes, incomeTotal, false);
      }
    } else {
      $('#stats-period-label').textContent = String(state.statsYear);
      const yearTx = state.transactions.filter((tx) => tx.type === 'expense' && tx.date.slice(0, 4) === String(state.statsYear));
      const total = yearTx.reduce((s, tx) => s + tx.amount, 0);
      $('#stats-total').textContent = money(total);
      $('#stats-avg-label').textContent = t('stats.avgMonth');
      $('#stats-avg').textContent = money(Math.round(total / 12));
      $('#stats-biggest-row').hidden = true;
      incomeSection.hidden = true;

      let max = 1;
      const rows = [];
      for (let m = 0; m < 12; m++) {
        const key = `${state.statsYear}-${String(m + 1).padStart(2, '0')}`;
        const sum = yearTx.filter((tx) => tx.date.slice(0, 7) === key).reduce((s, tx) => s + tx.amount, 0);
        max = Math.max(max, sum);
        rows.push({ m, sum });
      }
      $('#stats-year-empty').hidden = total > 0;
      $('#stats-empty-text').textContent = t('stats.yearEmpty');
      for (const row of rows) {
        const label = new Intl.DateTimeFormat(locale(), { month: 'short' }).format(new Date(state.statsYear, row.m, 1));
        expenseBars.appendChild(barRow(label, row.sum, max > 0 ? Math.round((row.sum / max) * 100) : 0, 'var(--accent)', null));
      }
    }
  }

  function barRow(label, amount, pct, color, budgetInfo) {
    const row = document.createElement('div');
    row.className = 'bar-row';
    const info = budgetInfo ? `<span class="bar-budget">${budgetInfo}</span>` : '';
    row.innerHTML = `
      <div class="bar-head"><span class="bar-name">${label}</span><span class="bar-value">${money(amount)}${pct !== null ? ` · ${pct}%` : ''} ${info}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color}"></div></div>`;
    return row;
  }

  function renderCategoryBars(container, txs, total, withBudgets) {
    const sums = new Map();
    for (const tx of txs) sums.set(tx.categoryId, (sums.get(tx.categoryId) || 0) + tx.amount);
    const rows = [...sums.entries()]
      .map(([catId, amount]) => ({ cat: state.categories.find((c) => c.id === catId), amount }))
      .filter((r) => r.cat)
      .sort((a, b) => b.amount - a.amount);
    if (rows.length === 0) {
      $('#stats-empty-text-2').textContent = t('stats.empty');
      $('#stats-empty').hidden = false;
      return;
    }
    for (const r of rows) {
      const pct = total > 0 ? Math.round((r.amount / total) * 100) : 0;
      let budgetInfo = null;
      let color = r.cat.color;
      if (withBudgets && (r.cat.budget || 0) > 0) {
        const left = r.cat.budget - r.amount;
        budgetInfo = left >= 0 ? t('stats.budgetLeft', { amount: money(left) }) : t('stats.budgetOver', { amount: money(-left) });
        if (left < 0) color = 'var(--expense)';
      }
      container.appendChild(barRow(`${r.cat.emoji === '✦' ? '' : r.cat.emoji + ' '}${catName(r.cat)}`, r.amount, pct, color, budgetInfo));
    }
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

  function icon(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  }

  function renderCategoryList() {
    const wrap = $('#category-list');
    wrap.innerHTML = '';
    for (const c of state.categories) {
      if (state.editingCatId === c.id) {
        wrap.appendChild(buildCategoryEditor(c));
        continue;
      }
      const row = document.createElement('div');
      row.className = 'category-row';
      row.innerHTML = `
        ${catIcon(c)}
        <div class="tx-info">
          <div class="tx-name"></div>
          <div class="tx-sub">${c.budget ? `${t('categories.budget')}: ${money(c.budget)}` : (c.kind === 'income' ? t('filter.income') : c.kind === 'both' ? t('filter.all') : t('filter.expense'))}</div>
        </div>`;
      row.querySelector('.tx-name').textContent = catName(c);
      const edit = document.createElement('button');
      edit.className = 'category-delete';
      edit.innerHTML = `${icon('pencil')}<span>${t('categories.edit')}</span>`;
      edit.addEventListener('click', () => {
        state.editingCatId = c.id;
        renderCategoryList();
      });
      row.appendChild(edit);
      const up = document.createElement('button');
      up.className = 'category-delete';
      up.setAttribute('aria-label', '↑');
      up.textContent = '↑';
      up.addEventListener('click', () => reorderCategory(c.id, -1));
      row.appendChild(up);
      const down = document.createElement('button');
      down.className = 'category-delete';
      down.setAttribute('aria-label', '↓');
      down.textContent = '↓';
      down.addEventListener('click', () => reorderCategory(c.id, 1));
      row.appendChild(down);
      const del = document.createElement('button');
      del.className = 'category-delete';
      del.innerHTML = `${icon('trash')}<span>${t('categories.delete')}</span>`;
      del.addEventListener('click', () => removeCategory(c.id));
      row.appendChild(del);
      wrap.appendChild(row);
    }
    renderChips();
  }

  function buildCategoryEditor(cat) {
    const row = document.createElement('div');
    row.className = 'category-editor';
    row.innerHTML = `
      <div class="editor-row">${catIcon(cat)}</div>
      <input type="text" id="edit-cat-name" maxlength="24" value="">
      <input type="text" id="edit-cat-emoji" maxlength="4" value="${cat.emoji}" aria-label="Emoji">
      <input type="number" id="edit-cat-budget" min="0" step="1" placeholder="${t('categories.budgetPlaceholder')}" value="${cat.budget || ''}">
      <div class="swatch-row" id="edit-cat-colors"></div>
      <div class="editor-actions">
        <button type="button" class="primary-btn" id="edit-cat-save">${t('categories.save')}</button>
        <button type="button" class="ghost-btn" id="edit-cat-cancel">${t('categories.cancel')}</button>
      </div>`;
    row.querySelector('#edit-cat-name').value = catName(cat);
    let selectedColor = cat.color;
    const swatches = row.querySelector('#edit-cat-colors');
    for (const color of PALETTE.concat(cat.color)) {
      if (!PALETTE.includes(color)) continue;
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'swatch' + (color === selectedColor ? ' selected' : '');
      sw.style.background = color;
      sw.setAttribute('aria-label', color);
      sw.addEventListener('click', () => {
        selectedColor = color;
        [...swatches.querySelectorAll('.swatch')].forEach((el) => el.classList.remove('selected'));
        sw.classList.add('selected');
      });
      swatches.appendChild(sw);
    }
    row.querySelector('#edit-cat-save').addEventListener('click', async () => {
      const name = row.querySelector('#edit-cat-name').value.trim();
      if (!name) return;
      const budget = Math.round(Number.parseFloat(row.querySelector('#edit-cat-budget').value.replace(',', '.')) * 100) || 0;
      const emoji = row.querySelector('#edit-cat-emoji').value.trim() || cat.emoji;
      const updated = { ...cat, name, emoji, color: selectedColor, budget: Math.max(0, budget) };
      await DB.put('categories', updated);
      state.categories = state.categories.map((c) => (c.id === updated.id ? updated : c));
      state.editingCatId = null;
      renderCategoryList();
      toast(t('toast.categoryUpdated'));
    });
    row.querySelector('#edit-cat-cancel').addEventListener('click', () => {
      state.editingCatId = null;
      renderCategoryList();
    });
    return row;
  }

  function reorderCategory(catId, delta) {
    const index = state.categories.findIndex((c) => c.id === catId);
    const target = index + delta;
    if (index < 0 || target < 0 || target >= state.categories.length) return;
    const list = [...state.categories];
    [list[index], list[target]] = [list[target], list[index]];
    list.forEach((c, i) => {
      c.order = i;
      DB.put('categories', c);
    });
    state.categories = list;
    renderCategoryList();
  }

  function renderChips() {
    const chips = $('#category-chips');
    if (!chips) return;
    chips.innerHTML = '';
    const kind = state.entry.type === 'income' ? 'income' : 'expense';
    const options = state.categories.filter((c) => c.kind === kind || c.kind === 'both');
    if (!options.some((c) => c.id === state.entry.categoryId)) {
      state.entry.categoryId = options[0]?.id ?? null;
    }
    for (const c of options) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip' + (c.id === state.entry.categoryId ? ' selected' : '');
      chip.innerHTML = `<span class="chip-icon" style="background:${c.color}1f;color:${c.color}">${c.icon && ICONS[c.icon] ? icon(c.icon) : c.emoji}</span><span>${catName(c)}</span>`;
      chip.addEventListener('click', () => {
        state.entry.categoryId = c.id;
        setSettingLocal('lastCategory', c.id);
        renderChips();
      });
      chips.appendChild(chip);
    }
  }

  async function removeCategory(catId) {
    const cat = state.categories.find((c) => c.id === catId);
    if (!cat) return;
    const used = state.transactions.filter((tx) => tx.categoryId === catId);
    if (used.length > 0) {
      if (!window.confirm(t('categories.reassignConfirm', { count: used.length }))) return;
      const fallback = state.categories.find((c) => c.id === 'cat-sonstiges');
      if (fallback) {
        for (const tx of used) {
          tx.categoryId = fallback.id;
          await DB.put('transactions', tx);
        }
      }
    }
    await DB.delete('categories', catId);
    state.categories = state.categories.filter((c) => c.id !== catId);
    if (state.entry.categoryId === catId) state.entry.categoryId = state.categories[0]?.id ?? null;
    await loadTransactions();
    render();
    toast(t('toast.categoryDeleted'));
  }

  async function loadTransactions() {
    state.transactions = (await DB.all('transactions')).sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  function openSheet(options = {}) {
    const { editTx, categoryId, note, amount } = options;
    state.previousEntry = null;
    state.saving = false;
    if (editTx) {
      state.editingId = editTx.id;
      state.entry = {
        type: editTx.type,
        amount: String(editTx.amount / 100).replace('.', ','),
        categoryId: editTx.categoryId,
        note: editTx.note || '',
        date: editTx.date,
        method: editTx.method || '',
      };
      $('#delete-entry').hidden = false;
      $('#save-another').hidden = true;
    } else {
      state.editingId = null;
      const validCat = state.categories.some((c) => c.id === categoryId);
      state.entry = {
        type: 'expense',
        amount: amount || '',
        categoryId: validCat ? categoryId : state.entry.categoryId,
        note: note || '',
        date: new Date().toISOString(),
        method: '',
      };
      $('#delete-entry').hidden = true;
      $('#save-another').hidden = false;
    }
    const dateValue = state.entry.date.slice(0, 10);
    $('#date-input').value = dateValue;
    $('#note-input').value = state.entry.note;
    renderNoteSuggestions();
    renderMethodChips();
    updateTypeSegmented();
    updateAmountDisplay();
    updateSaveButton();
    renderChips();
    const backdrop = $('#sheet-backdrop');
    const sheet = $('#entry-sheet');
    backdrop.hidden = false;
    sheet.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add('visible');
      sheet.classList.add('visible');
      const first = sheet.querySelector('#type-segmented button');
      if (first) first.focus({ preventScroll: true });
    });
  }

  function closeSheet() {
    const backdrop = $('#sheet-backdrop');
    const sheet = $('#entry-sheet');
    backdrop.classList.remove('visible');
    sheet.classList.remove('visible');
    state.editingId = null;
    setTimeout(() => {
      backdrop.hidden = true;
      sheet.hidden = true;
    }, 280);
    const fab = $('#fab-add');
    if (fab) fab.focus({ preventScroll: true });
  }

  function updateTypeSegmented() {
    $$('#type-segmented button').forEach((b) => b.classList.toggle('active', b.dataset.type === state.entry.type));
  }

  function updateAmountDisplay() {
    const display = $('#amount-display');
    display.textContent = Util.formatEntryAmount(state.entry.amount);
    const cents = Util.parseAmount(state.entry.amount);
    display.classList.toggle('over-limit', cents !== null && cents > MAX_AMOUNT_CENTS);
  }

  function updateSaveButton() {
    $('#save-entry').disabled = Util.parseAmount(state.entry.amount) === null || state.saving;
  }

  function pressKey(key) {
    let a = state.entry.amount;
    if (key === 'del') {
      a = a.slice(0, -1);
    } else if (key === 'dot') {
      const lastPart = a.split('+').pop();
      if (!lastPart.includes(',')) a = a === '' ? '0,' : a + ',';
    } else if (key === 'plus') {
      if (a && !a.endsWith('+') && Util.parseAmount(a.replace(/\++$/, '')) !== null) a += '+';
    } else {
      const lastPart = a.split('+').pop();
      if (lastPart.replace(/[.,]/g, '').length >= 7) return;
      a += key;
    }
    state.entry.amount = a;
    updateAmountDisplay();
    updateSaveButton();
    vibrate(8);
  }

  function renderNoteSuggestions() {
    const datalist = $('#note-suggestions');
    datalist.innerHTML = '';
    const seen = new Set();
    for (const tx of state.transactions) {
      const note = (tx.note || '').trim();
      if (note.length < 2 || seen.has(note.toLowerCase())) continue;
      seen.add(note.toLowerCase());
      const opt = document.createElement('option');
      opt.value = note;
      datalist.appendChild(opt);
      if (seen.size >= 30) break;
    }
  }

  function renderMethodChips() {
    const wrap = $('#method-chips');
    wrap.innerHTML = '';
    for (const method of ['', 'cash', 'card', 'other']) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'method-chip' + (state.entry.method === method ? ' selected' : '');
      chip.textContent = method === '' ? '–' : t(`method.${method}`);
      chip.setAttribute('aria-label', method === '' ? '–' : t(`method.${method}`));
      chip.addEventListener('click', () => {
        state.entry.method = method;
        renderMethodChips();
      });
      wrap.appendChild(chip);
    }
  }

  async function saveEntry(saveAnother) {
    if (state.saving) return;
    const cents = Util.parseAmount(state.entry.amount);
    if (cents === null) {
      toast(t('toast.amountInvalid'));
      return;
    }
    state.saving = true;
    updateSaveButton();
    const dateValue = $('#date-input').value || Util.isoDate(new Date());
    const [y, m, d] = dateValue.split('-').map(Number);
    const date = new Date(y, m - 1, d, 12, 0, 0);
    const note = $('#note-input').value.trim();
    let backup = null;
    let tx;
    if (state.editingId) {
      tx = state.transactions.find((x) => x.id === state.editingId);
      backup = { ...tx };
      Object.assign(tx, {
        type: state.entry.type,
        amount: cents,
        categoryId: state.entry.categoryId,
        note,
        date: date.toISOString(),
        method: state.entry.method,
      });
    } else {
      tx = {
        id: id('tx'),
        type: state.entry.type,
        amount: cents,
        categoryId: state.entry.categoryId,
        note,
        date: date.toISOString(),
        method: state.entry.method,
      };
    }
    try {
      await DB.put('transactions', tx);
      await loadTransactions();
      state.saving = false;
      if (saveAnother) {
        resetSheetForNew();
        toast(t('toast.saved'));
        render();
      } else {
        closeSheet();
        if (backup) {
          toast(t('toast.saved'), t('toast.undo'), async () => {
            await DB.put('transactions', backup);
            await loadTransactions();
            render();
            toast(t('toast.undone'));
          });
        } else {
          toast(t('toast.saved'));
        }
        render();
      }
    } catch (err) {
      state.saving = false;
      updateSaveButton();
      toast(t('toast.error'));
    }
  }

  function resetSheetForNew() {
    state.editingId = null;
    state.entry = { ...state.entry, amount: '', note: '', method: '', date: new Date().toISOString() };
    $('#note-input').value = '';
    $('#date-input').value = state.entry.date.slice(0, 10);
    $('#delete-entry').hidden = true;
    $('#save-another').hidden = false;
    updateAmountDisplay();
    updateSaveButton();
    renderChips();
    renderMethodChips();
  }

  async function deleteEntry() {
    const tx = state.transactions.find((x) => x.id === state.editingId);
    if (!tx) return;
    await DB.delete('transactions', tx.id);
    await loadTransactions();
    closeSheet();
    toast(t('toast.deleted'), t('toast.undo'), async () => {
      await DB.put('transactions', tx);
      await loadTransactions();
      render();
      toast(t('toast.undone'));
    });
    render();
  }

  async function addCategory(event) {
    event.preventDefault();
    const name = $('#category-name').value.trim();
    const emoji = $('#category-emoji').value.trim() || '✦';
    if (!name) return;
    const cat = { id: id('cat'), name, emoji, icon: '', color: PALETTE[state.categories.length % PALETTE.length], kind: 'expense', budget: 0, order: state.categories.length };
    await DB.put('categories', cat);
    state.categories.push(cat);
    $('#category-name').value = '';
    $('#category-emoji').value = '';
    renderCategoryList();
    toast(t('toast.categoryAdded'));
  }

  let toastTimer = null;
  function toast(message, actionLabel, actionFn) {
    const el = $('#toast');
    $('#toast-text-holder').textContent = message;
    const btn = $('#toast-action');
    btn.hidden = !actionLabel;
    if (actionLabel) {
      btn.textContent = actionLabel;
      btn.onclick = () => {
        el.classList.remove('visible');
        clearTimeout(toastTimer);
        actionFn();
      };
    }
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('visible');
      setTimeout(() => { el.hidden = true; }, 250);
    }, actionLabel ? 6000 : 1800);
  }

  function renderRecurringList() {
    const wrap = $('#recurring-list');
    wrap.innerHTML = '';
    $('#recurring-empty').hidden = state.recurrents.length > 0;
    $('#recurring-empty').textContent = t('recurring.empty');
    for (const r of state.recurrents) {
      const cat = state.categories.find((c) => c.id === r.categoryId);
      const row = document.createElement('div');
      row.className = 'category-row';
      row.innerHTML = `
        ${cat ? catIcon(cat) : ''}
        <div class="tx-info">
          <div class="tx-name"></div>
          <div class="tx-sub">${t('recurring.monthlyOn', { day: r.day })} · ${r.type === 'income' ? t('sheet.typeIncome') : t('sheet.typeExpense')}</div>
        </div>
        <span class="tx-amount ${r.type}">${money(r.amount)}</span>`;
      row.querySelector('.tx-name').textContent = r.name;
      const del = document.createElement('button');
      del.className = 'category-delete';
      del.innerHTML = `${icon('trash')}`;
      del.setAttribute('aria-label', t('categories.delete'));
      del.addEventListener('click', async () => {
        await DB.delete('recurrents', r.id);
        state.recurrents = state.recurrents.filter((x) => x.id !== r.id);
        renderRecurringList();
        toast(t('toast.recurringDeleted'));
      });
      row.appendChild(del);
      wrap.appendChild(row);
    }
  }

  async function addRecurring(event) {
    event.preventDefault();
    const name = $('#recurring-name').value.trim();
    const day = Math.min(28, Math.max(1, Math.round(Number($('#recurring-day').value) || 1)));
    const amount = Util.parseAmount($('#recurring-amount').value);
    if (!name || amount === null) return;
    const type = $('#recurring-type').value;
    const options = state.categories.filter((c) => c.kind === type || c.kind === 'both');
    const rec = {
      id: id('rec'),
      name,
      amount,
      type,
      categoryId: options[0]?.id ?? null,
      day,
      startMonth: Util.monthKey(new Date()),
      active: true,
    };
    await DB.put('recurrents', rec);
    state.recurrents.push(rec);
    state.recurrents.sort((a, b) => a.day - b.day);
    $('#recurring-name').value = '';
    $('#recurring-day').value = '';
    $('#recurring-amount').value = '';
    await materializeRecurring();
    await loadTransactions();
    renderRecurringList();
    render();
    toast(t('toast.recurringAdded'));
  }

  async function exportData() {
    const settingsExport = { ...state.settings };
    delete settingsExport.pinHash;
    const payload = {
      app: 'pockit',
      schema: 2,
      exportedAt: new Date().toISOString(),
      data: {
        transactions: state.transactions,
        categories: state.categories,
        recurrents: state.recurrents,
        settings: settingsExport,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pockit-backup-${Util.isoDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast(t('toast.exportDone'));
  }

  async function importData(file) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const data = parsed && parsed.data;
      if (!data || !Array.isArray(data.transactions) || !Array.isArray(data.categories)) {
        toast(t('toast.importFailed'));
        return;
      }
      const keepPin = state.settings.pinHash;
      const keepOnboarded = state.settings.onboarded;
      for (const store of DB.stores) await DB.clear(store);
      await DB.putMany('transactions', data.transactions);
      await DB.putMany('categories', data.categories);
      if (Array.isArray(data.recurrents)) await DB.putMany('recurrents', data.recurrents);
      if (data.settings && typeof data.settings === 'object') {
        for (const [key, value] of Object.entries(data.settings)) {
          if (key === 'pinHash') continue;
          await DB.put('settings', { key, value });
        }
      }
      if (keepPin) await DB.put('settings', { key: 'pinHash', value: keepPin });
      await DB.put('settings', { key: 'onboarded', value: keepOnboarded });
      await loadAll();
      applyTheme();
      applyI18n();
      state.renderLimit = PAGE_SIZE;
      render();
      toast(t('toast.importDone'));
    } catch (err) {
      toast(t('toast.importFailed'));
    }
  }

  async function resetData() {
    if (!window.confirm(t('data.resetConfirm'))) return;
    for (const store of DB.stores) await DB.clear(store);
    await loadAll();
    applyTheme();
    state.renderLimit = PAGE_SIZE;
    render();
    toast(t('toast.deleted'));
  }

  function renderSecurityStatus() {
    const status = $('#security-status');
    if (!status) return;
    status.textContent = state.settings.pinHash ? t('toast.pinSaved') : '';
    $('#pin-save').hidden = !!state.settings.pinHash;
    $('#pin-remove').hidden = !state.settings.pinHash;
  }

  async function savePin() {
    const pin = $('#pin-input').value.trim();
    if (!/^\d{4}$/.test(pin)) {
      toast(t('lock.hint'));
      return;
    }
    const hashes = await pinHashes(pin);
    setSettingLocal('pinHash', hashes[0]);
    $('#pin-input').value = '';
    renderSecurityStatus();
    toast(t('toast.pinSaved'));
  }

  async function removePin() {
    setSettingLocal('pinHash', '');
    renderSecurityStatus();
    toast(t('toast.pinRemoved'));
  }

  async function unlock() {
    const pin = $('#lock-input').value.trim();
    const hashes = await pinHashes(pin);
    if (hashes.includes(state.settings.pinHash)) {
      state.locked = false;
      $('#lock-overlay').hidden = true;
      $('#lock-input').value = '';
    } else {
      $('#lock-input').value = '';
      toast(t('lock.wrong'));
    }
  }

  async function forgotPin() {
    if (!window.confirm(t('lock.forgotConfirm'))) return;
    for (const store of DB.stores) await DB.clear(store);
    state.settings.pinHash = '';
    await loadAll();
    $('#lock-overlay').hidden = true;
    state.locked = false;
    applyTheme();
    render();
  }

  function showOnboarding() {
    $('#onboarding-overlay').hidden = false;
    $('#onboarding-title-1').textContent = t('onboarding.1.title');
    $('#onboarding-text-1').textContent = t('onboarding.1.text');
    $('#onboarding-title-2').textContent = t('onboarding.2.title');
    $('#onboarding-text-2').textContent = t('onboarding.2.text');
    $('#onboarding-title-3').textContent = t('onboarding.3.title');
    $('#onboarding-text-3').textContent = t('onboarding.3.text');
    $('#onboarding-start').textContent = t('onboarding.start');
  }

  function finishOnboarding() {
    setSettingLocal('onboarded', true);
    $('#onboarding-overlay').hidden = true;
    openSheet({});
  }

  function showFatal() {
    $('#fatal-overlay').hidden = false;
    $('#fatal-title').textContent = t('error.title');
    $('#fatal-text').textContent = t('error.text');
    $('#fatal-retry').textContent = t('error.retry');
  }

  function bindEvents() {
    $$('.tab-bar .tab').forEach((tab) => tab.addEventListener('click', () => switchView(tab.dataset.view)));
    $('#fab-add').addEventListener('click', () => openSheet({}));
    $('#sheet-backdrop').addEventListener('click', closeSheet);

    $('#home-prev-month').addEventListener('click', () => { state.homeMonth = Util.shiftMonth(state.homeMonth, -1); renderHome(); });
    $('#home-next-month').addEventListener('click', () => { state.homeMonth = Util.shiftMonth(state.homeMonth, 1); renderHome(); });
    $('#stats-prev-month').addEventListener('click', () => {
      if (state.statsMode === 'month') state.statsMonth = Util.shiftMonth(state.statsMonth, -1);
      else state.statsYear -= 1;
      renderStats();
    });
    $('#stats-next-month').addEventListener('click', () => {
      if (state.statsMode === 'month') state.statsMonth = Util.shiftMonth(state.statsMonth, 1);
      else state.statsYear += 1;
      renderStats();
    });

    $$('#type-segmented button').forEach((b) => b.addEventListener('click', () => {
      state.entry.type = b.dataset.type;
      updateTypeSegmented();
      renderChips();
    }));
    $$('.numpad button').forEach((b) => b.addEventListener('click', () => pressKey(b.dataset.key)));
    $('#amount-plus').addEventListener('click', () => pressKey('plus'));
    $('#save-entry').addEventListener('click', () => saveEntry(false));
    $('#save-another').addEventListener('click', () => saveEntry(true));
    $('#delete-entry').addEventListener('click', deleteEntry);
    $('#note-input').addEventListener('input', (e) => { state.entry.note = e.target.value; });
    $('#date-input').addEventListener('change', (e) => {
      state.entry.date = e.target.value ? `${e.target.value}T12:00:00` : new Date().toISOString();
    });

    $$('#theme-segmented button').forEach((b) => b.addEventListener('click', () => {
      setSettingLocal('theme', b.dataset.themeChoice);
      applyTheme();
    }));
    $$('#lang-segmented button').forEach((b) => b.addEventListener('click', () => {
      setSettingLocal('lang', b.dataset.langChoice);
      applyI18n();
      seedCategories().then(() => { render(); });
    }));
    $('#currency-select').addEventListener('change', (e) => {
      setSettingLocal('currency', e.target.value);
      render();
    });
    $$('#weekstart-segmented button').forEach((b) => b.addEventListener('click', () => {
      setSettingLocal('weekStart', Number(b.dataset.weekStart));
      renderHome();
    }));

    $('#category-form').addEventListener('submit', addCategory);
    $('#recurring-form').addEventListener('submit', addRecurring);
    $('#recurring-type').addEventListener('change', () => { });

    $$('#stats-mode button').forEach((b) => b.addEventListener('click', () => {
      state.statsMode = b.dataset.mode;
      renderStats();
    }));
    $$('#group-mode button').forEach((b) => b.addEventListener('click', () => {
      state.grouping = b.dataset.group;
      state.renderLimit = PAGE_SIZE;
      renderTxList();
    }));
    $$('#tx-filter button').forEach((b) => b.addEventListener('click', () => {
      state.txFilter = b.dataset.filter;
      state.renderLimit = PAGE_SIZE;
      renderTxList();
    }));
    $('#search-input').addEventListener('input', (e) => {
      state.search = e.target.value;
      state.renderLimit = PAGE_SIZE;
      renderTxList();
    });
    $('#tx-more').addEventListener('click', () => {
      state.renderLimit += PAGE_SIZE;
      renderTxList();
    });

    $('#export-btn').addEventListener('click', exportData);
    $('#import-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) importData(file);
      e.target.value = '';
    });
    $('#reset-btn').addEventListener('click', resetData);

    $('#pin-save').addEventListener('click', savePin);
    $('#pin-remove').addEventListener('click', removePin);
    $('#lock-unlock').addEventListener('click', unlock);
    $('#lock-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') unlock();
    });
    $('#lock-forgot').addEventListener('click', forgotPin);
    $('#onboarding-start').addEventListener('click', finishOnboarding);
    $('#fatal-retry').addEventListener('click', () => location.reload());

    $('#update-reload').textContent = t('update.reload');
    $('#update-text').textContent = t('update.available');
    $('#offline-text').textContent = t('offline.banner');

    const updateOffline = () => { $('#offline-banner').hidden = navigator.onLine; };
    window.addEventListener('online', updateOffline);
    window.addEventListener('offline', updateOffline);
    updateOffline();

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

    document.addEventListener('keydown', (e) => {
      const sheetOpen = !$('#entry-sheet').hidden;
      const lockOpen = !$('#lock-overlay').hidden;
      if (lockOpen) {
        if (e.key === 'Enter') unlock();
        return;
      }
      if (e.key === 'Escape' && sheetOpen) {
        closeSheet();
        return;
      }
      if (!sheetOpen) return;
      if (e.key === 'Enter' && !$('#save-entry').disabled) {
        e.preventDefault();
        saveEntry(false);
        return;
      }
      if (/^[0-9]$/.test(e.key) && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        pressKey(e.key);
      } else if ((e.key === ',' || e.key === '.') && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        pressKey('dot');
      } else if (e.key === '+' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        pressKey('plus');
      } else if (e.key === 'Backspace' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        pressKey('del');
      } else if (e.key === 'Tab') {
        const focusables = $$('#entry-sheet button, #entry-sheet input').filter((el) => !el.closest('[hidden]'));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('error', () => toast(t('toast.error')));
    window.addEventListener('unhandledrejection', () => toast(t('toast.error')));
  }

  function handleDeepLink() {
    const params = new URLSearchParams(location.search);
    const shared = params.get('text') || params.get('title');
    if (shared) {
      const match = shared.match(/(\d+(?:[.,]\d+)?)/);
      openSheet({
        note: shared.slice(0, 40),
        amount: match ? match[1] : '',
      });
      history.replaceState(null, '', location.pathname);
      return true;
    }
    if (location.hash === '#new') {
      openSheet({});
      history.replaceState(null, '', location.pathname);
      return true;
    }
    if (location.hash === '#stats') {
      switchView('stats');
      history.replaceState(null, '', location.pathname);
      return true;
    }
    return false;
  }

  async function init() {
    try {
      await DB.open();
      await loadAll();
      applyI18n();
      applyTheme();
      if (DB.mode !== 'idb') {
        $('#storage-banner').hidden = false;
      }
      $('#about-text').textContent = t('about.text', { version: APP_VERSION });
      $('#currency-select').value = state.settings.currency;
      $$('#weekstart-segmented button').forEach((b) => b.classList.toggle('active', Number(b.dataset.weekStart) === state.settings.weekStart));
      bindEvents();
      switchView('home');
      if (!state.settings.onboarded) {
        showOnboarding();
      } else if (state.settings.pinHash) {
        state.locked = true;
        $('#lock-overlay').hidden = false;
        $('#lock-hint').textContent = t('lock.hint');
        $('#lock-title').textContent = t('lock.title');
        $('#lock-unlock').textContent = t('lock.unlock');
        $('#lock-forgot').textContent = t('lock.forgot');
        setTimeout(() => $('#lock-input').focus(), 100);
      } else {
        handleDeepLink();
      }
      registerServiceWorker();
    } catch (err) {
      showFatal();
    }
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
