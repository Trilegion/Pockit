(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.Util = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const AMOUNT_PART = /^\d{0,7}(?:[.,]\d{0,2})?$/;

  function parseAmount(input) {
    if (typeof input !== 'string') return null;
    const trimmed = input.trim();
    if (!trimmed) return null;
    const parts = trimmed.split('+').map((p) => p.trim()).filter(Boolean);
    if (parts.length === 0) return null;
    let total = 0;
    for (const part of parts) {
      if (!AMOUNT_PART.test(part)) return null;
      const value = Number.parseFloat(part.replace(',', '.'));
      if (!Number.isFinite(value)) return null;
      total += value * 100;
    }
    const cents = Math.round(total);
    return cents > 0 ? cents : null;
  }

  function formatEntryAmount(str) {
    if (!str) return '0 €';
    const parts = str.split('+').map((p) => p.trim()).filter(Boolean);
    const fmt = (p) => {
      const [int, dec] = p.split(',');
      if (dec === undefined) return int;
      return `${int},${dec.padEnd(2, '0').slice(0, 2)}`;
    };
    return `${parts.map(fmt).join(' + ')} €`;
  }

  function money(cents, currency, locale) {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100);
  }

  function monthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  function shiftMonth(key, delta) {
    const [y, m] = key.split('-').map(Number);
    return monthKey(new Date(y, m - 1 + delta, 1));
  }

  function monthLabel(key, locale) {
    const [y, m] = key.split('-').map(Number);
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1));
  }

  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function dayMarker(iso, today) {
    const d = new Date(iso);
    const t = today || new Date();
    const y = new Date(t);
    y.setDate(t.getDate() - 1);
    if (sameDay(d, t)) return 'today';
    if (sameDay(d, y)) return 'yesterday';
    return null;
  }

  function dateLabel(iso, locale) {
    return new Intl.DateTimeFormat(locale, { weekday: 'short', day: '2-digit', month: '2-digit' }).format(new Date(iso));
  }

  function startOfWeek(date, weekStartDay) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diff = (d.getDay() - weekStartDay + 7) % 7;
    d.setDate(d.getDate() - diff);
    return d;
  }

  function isoDate(date) {
    const p = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
  }

  function groupKey(date, mode, weekStartDay) {
    if (mode === 'week') return isoDate(startOfWeek(date, weekStartDay));
    if (mode === 'month') return monthKey(date);
    return isoDate(date);
  }

  function weekRangeLabel(startIso, locale) {
    const start = new Date(startIso);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const day = { day: 'numeric' };
    const dayMonth = { day: 'numeric', month: 'short' };
    if (start.getMonth() === end.getMonth()) {
      return `${new Intl.DateTimeFormat(locale, day).format(start)}.–${new Intl.DateTimeFormat(locale, dayMonth).format(end)}`;
    }
    return `${new Intl.DateTimeFormat(locale, dayMonth).format(start)} – ${new Intl.DateTimeFormat(locale, dayMonth).format(end)}`;
  }

  function daysInMonth(year, monthIndex) {
    return new Date(year, monthIndex + 1, 0).getDate();
  }

  return {
    parseAmount,
    formatEntryAmount,
    money,
    monthKey,
    shiftMonth,
    monthLabel,
    dayMarker,
    dateLabel,
    startOfWeek,
    isoDate,
    groupKey,
    weekRangeLabel,
    daysInMonth,
  };
});
