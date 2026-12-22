import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

globalThis.window = globalThis;

const DB = require('../js/db.js');

test('falls back to memory storage when no storage is available', async () => {
  await DB.open();
  assert.equal(DB.mode, 'memory');
  assert.equal(DB.persistent, false);
});

test('memory backend keeps rows during the session', async () => {
  await DB.open();
  await DB.put('transactions', { id: 'tx-1', amount: 990 });
  await DB.put('settings', { key: 'lang', value: 'en' });
  assert.equal((await DB.get('transactions', 'tx-1')).amount, 990);
  assert.equal((await DB.get('settings', 'lang')).value, 'en');
  await DB.delete('transactions', 'tx-1');
  assert.equal(await DB.get('transactions', 'tx-1'), undefined);
  await DB.putMany('recurrents', [{ id: 'r-1', name: 'rent' }]);
  assert.equal((await DB.all('recurrents')).length, 1);
  await DB.clear('recurrents');
  assert.equal((await DB.all('recurrents')).length, 0);
});
