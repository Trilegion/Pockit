const DB = (() => {
  const NAME = 'pockit';
  const VERSION = 2;
  const STORES = ['transactions', 'categories', 'settings', 'recurrents'];
  let db = null;

  function open() {
    return new Promise((resolve, reject) => {
      if (db) return resolve(db);
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = (event) => {
        const d = event.target.result;
        for (const store of STORES) {
          if (!d.objectStoreNames.contains(store)) {
            d.createObjectStore(store, { keyPath: store === 'settings' ? 'key' : 'id' });
          }
        }
      };
      req.onsuccess = () => { db = req.result; resolve(db); };
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('indexeddb blocked'));
    });
  }

  function run(storeName, mode, action) {
    return open().then((d) => new Promise((resolve, reject) => {
      const tx = d.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const result = action(store);
      tx.oncomplete = () => resolve(result && result.result !== undefined ? result.result : result);
      tx.onerror = () => reject(tx.error);
    }));
  }

  return {
    open,
    stores: STORES,
    all: (storeName) => run(storeName, 'readonly', (s) => s.getAll()),
    get: (storeName, key) => run(storeName, 'readonly', (s) => s.get(key)),
    put: (storeName, value) => run(storeName, 'readwrite', (s) => s.put(value)),
    putMany: (storeName, values) => run(storeName, 'readwrite', (s) => {
      for (const v of values) s.put(v);
    }),
    delete: (storeName, key) => run(storeName, 'readwrite', (s) => s.delete(key)),
    clear: (storeName) => run(storeName, 'readwrite', (s) => s.clear()),
  };
})();
