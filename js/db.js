(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DB = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const NAME = 'pockit';
  const VERSION = 2;
  const STORES = ['transactions', 'categories', 'settings', 'recurrents'];
  const LOCAL_PREFIX = 'pockit:store:';
  const ID_FIELDS = new Map(STORES.map((s) => [s, s === 'settings' ? 'key' : 'id']));
  let db = null;
  let mode = null;
  const memory = new Map();

  function openIdb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('indexeddb unavailable'));
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = (event) => {
        const d = event.target.result;
        for (const store of STORES) {
          if (!d.objectStoreNames.contains(store)) {
            d.createObjectStore(store, { keyPath: ID_FIELDS.get(store) });
          }
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('indexeddb blocked'));
    });
  }

  function idbWriteTest(d) {
    return new Promise((resolve, reject) => {
      const tx = d.transaction('settings', 'readwrite');
      tx.objectStore('settings').put({ key: '__pockit_write_test', value: 1 });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('indexeddb write failed'));
      tx.onabort = () => reject(tx.error || new Error('indexeddb write aborted'));
    });
  }

  function localWriteTest() {
    const key = LOCAL_PREFIX + '__test';
    localStorage.setItem(key, '1');
    localStorage.removeItem(key);
  }

  async function detect() {
    if (mode) return;
    try {
      db = await openIdb();
      await idbWriteTest(db);
      mode = 'idb';
      return;
    } catch { }
    try {
      localWriteTest();
      mode = 'local';
      return;
    } catch { }
    mode = 'memory';
  }

  function open() {
    return detect();
  }

  function memoryStore(name) {
    if (!memory.has(name)) memory.set(name, new Map());
    return memory.get(name);
  }

  async function readRows(name) {
    if (mode === 'idb') {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(name, 'readonly');
        const req = tx.objectStore(name).getAll();
        tx.oncomplete = () => resolve(req.result || []);
        tx.onerror = () => reject(tx.error);
      });
    }
    if (mode === 'local') {
      try {
        return JSON.parse(localStorage.getItem(LOCAL_PREFIX + name) || '[]');
      } catch {
        return [];
      }
    }
    return [...memoryStore(name).values()];
  }

  async function writeRows(name, rows) {
    if (mode === 'idb') {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite');
        const store = tx.objectStore(name);
        store.clear();
        for (const row of rows) store.put(row);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    if (mode === 'local') {
      localStorage.setItem(LOCAL_PREFIX + name, JSON.stringify(rows));
      return;
    }
    const map = memoryStore(name);
    map.clear();
    for (const row of rows) map.set(row[ID_FIELDS.get(name)], row);
  }

  async function all(name) {
    return readRows(name);
  }

  async function get(name, key) {
    if (mode === 'idb') {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(name, 'readonly');
        const req = tx.objectStore(name).get(key);
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
      });
    }
    const rows = await all(name);
    return rows.find((row) => row[ID_FIELDS.get(name)] === key) || undefined;
  }

  async function put(name, value) {
    const idField = ID_FIELDS.get(name);
    if (mode === 'idb') {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite');
        tx.objectStore(name).put(value);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    const rows = await readRows(name);
    const index = rows.findIndex((row) => row[idField] === value[idField]);
    if (index >= 0) rows[index] = value;
    else rows.push(value);
    await writeRows(name, rows);
  }

  async function putMany(name, values) {
    if (mode === 'idb') {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite');
        const store = tx.objectStore(name);
        for (const value of values) store.put(value);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    const rows = await readRows(name);
    const idField = ID_FIELDS.get(name);
    for (const value of values) {
      const index = rows.findIndex((row) => row[idField] === value[idField]);
      if (index >= 0) rows[index] = value;
      else rows.push(value);
    }
    await writeRows(name, rows);
  }

  async function del(name, key) {
    if (mode === 'idb') {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite');
        tx.objectStore(name).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    const rows = await readRows(name);
    await writeRows(name, rows.filter((row) => row[ID_FIELDS.get(name)] !== key));
  }

  async function clear(name) {
    if (mode === 'idb') {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite');
        tx.objectStore(name).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    await writeRows(name, []);
  }

  return {
    open,
    stores: STORES,
    get mode() { return mode; },
    get persistent() { return mode === 'idb' || mode === 'local'; },
    all,
    get,
    put,
    putMany,
    delete: del,
    clear,
  };
});
