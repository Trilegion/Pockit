import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

globalThis.window = globalThis;
const store = new Map();
globalThis.localStorage = {
  setItem: (k, v) => store.set(k, String(v)),
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  removeItem: (k) => store.delete(k),
};

const DB = require('../js/db.js');

test('falls back to local storage when indexedDB is unavailable', async () => {
  await DB.open();
  assert.equal(DB.mode, 'local');
  assert.equal(DB.persistent, true);
});

test('local backend persists rows per store', async () => {
  await DB.open();
  await DB.put('transactions', { id: 'tx-1', amount: 1200 });
  await DB.put('transactions', { id: 'tx-2', amount: 500 });
  await DB.put('transactions', { id: 'tx-1', amount: 1300 });
  await DB.put('settings', { key: 'theme', value: 'dark' });
  assert.equal((await DB.get('transactions', 'tx-1')).amount, 1300);
  assert.equal((await DB.get('settings', 'theme')).value, 'dark');
  assert.equal((await DB.all('transactions')).length, 2);
  await DB.delete('transactions', 'tx-1');
  assert.equal(await DB.get('transactions', 'tx-1'), undefined);
  await DB.putMany('categories', [{ id: 'a' }, { id: 'b' }]);
  assert.equal((await DB.all('categories')).length, 2);
  await DB.clear('categories');
  assert.equal((await DB.all('categories')).length, 0);
});
