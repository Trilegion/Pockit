import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Util = require('../js/util.js');

test('parseAmount parses whole euros', () => {
  assert.equal(Util.parseAmount('12'), 1200);
  assert.equal(Util.parseAmount('0,99'), 99);
});

test('parseAmount parses decimal comma and dot', () => {
  assert.equal(Util.parseAmount('12,5'), 1250);
  assert.equal(Util.parseAmount('12,50'), 1250);
  assert.equal(Util.parseAmount('12.50'), 1250);
});

test('parseAmount sums plus-separated parts', () => {
  assert.equal(Util.parseAmount('3+4,90'), 790);
  assert.equal(Util.parseAmount('1+2+3'), 600);
});

test('parseAmount rejects invalid input', () => {
  assert.equal(Util.parseAmount(''), null);
  assert.equal(Util.parseAmount('abc'), null);
  assert.equal(Util.parseAmount('0'), null);
  assert.equal(Util.parseAmount('12,345'), null);
  assert.equal(Util.parseAmount('12.34.56'), null);
  assert.equal(Util.parseAmount('++'), null);
  assert.equal(Util.parseAmount('1e5'), null);
});

test('formatEntryAmount pads decimals', () => {
  assert.equal(Util.formatEntryAmount('12'), '12 €');
  assert.equal(Util.formatEntryAmount('12,5'), '12,50 €');
  assert.equal(Util.formatEntryAmount(''), '0 €');
});

test('formatEntryAmount keeps expressions readable', () => {
  assert.equal(Util.formatEntryAmount('3+4,90'), '3 + 4,90 €');
});

test('monthKey formats padded months', () => {
  assert.equal(Util.monthKey(new Date(2026, 0, 17)), '2026-01');
  assert.equal(Util.monthKey(new Date(2026, 11, 31)), '2026-12');
});

test('shiftMonth wraps across years', () => {
  assert.equal(Util.shiftMonth('2026-01', -1), '2025-12');
  assert.equal(Util.shiftMonth('2025-12', 1), '2026-01');
});

test('monthLabel uses locale formatting', () => {
  assert.match(Util.monthLabel('2026-01', 'de-DE'), /Januar 2026/);
});

test('dayMarker detects today and yesterday', () => {
  const now = new Date();
  assert.equal(Util.dayMarker(new Date(Date.now()).toISOString().slice(0, 10) + 'T12:00:00', now), 'today');
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  assert.equal(Util.dayMarker(yesterday.toISOString().slice(0, 10) + 'T12:00:00', now), 'yesterday');
  assert.equal(Util.dayMarker('2020-01-01T12:00:00', now), null);
});

test('groupKey groups by day, week and month', () => {
  const d = new Date(2026, 0, 15, 12);
  assert.equal(Util.groupKey(d, 'day', 1), '2026-01-15');
  assert.equal(Util.groupKey(d, 'month', 1), '2026-01');
  assert.match(Util.groupKey(d, 'week', 1), /^\d{4}-\d{2}-\d{2}$/);
});

test('week starts on monday by default', () => {
  const wednesday = new Date(2026, 0, 14, 12);
  assert.equal(Util.isoDate(Util.startOfWeek(wednesday, 1)), '2026-01-12');
  assert.equal(Util.isoDate(Util.startOfWeek(wednesday, 0)), '2026-01-11');
});

test('weekRangeLabel formats a within-month range', () => {
  assert.match(Util.weekRangeLabel('2026-01-12', 'de-DE'), /12\.–18\. Jan/);
});

test('money formats with currency', () => {
  assert.match(Util.money(1250, 'EUR', 'de-DE'), /12,50/);
  assert.match(Util.money(1250, 'USD', 'en-US'), /12\.50/);
});

test('daysInMonth handles leap years', () => {
  assert.equal(Util.daysInMonth(2026, 1), 28);
  assert.equal(Util.daysInMonth(2024, 1), 29);
  assert.equal(Util.daysInMonth(2026, 11), 31);
});
