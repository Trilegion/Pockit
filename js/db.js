const DB = (() => {
  const NAME = 'pockit';
  const VERSION = 1;
  let db = null;

  function open() {
    return new Promise((resolve, reject) => {
      if (db) return resolve(db);
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = (event) => {
        const d = event.target.result;
        if (!d.objectStoreNames.contains('transactions')) {
          d.createObjectStore('transactions', { keyPath: 'id' });
        }
        if (!d.objectStoreNames.contains('categories')) {
          d.createObjectStore('categories', { keyPath: 'id' });
        }
        if (!d.objectStoreNames.contains('settings')) {
          d.createObjectStore('settings', { keyPath: 'key' });
        }
      };
      req.onsuccess = () => { db = req.result; resolve(db); };
      req.onerror = () => reject(req.error);
    });
  }

  function run(storeName, mode, action) {
    return open().then((d) => new Promise((resolve, reject) => {
      const tx = d.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const result = action(store);
      tx.oncomplete = () => resolve(result.result !== undefined ? result.result : result);
      tx.onerror = () => reject(tx.error);
    }));
  }

  return {
    open,
    all: (storeName) => run(storeName, 'readonly', (s) => s.getAll()),
    get: (storeName, key) => run(storeName, 'readonly', (s) => s.get(key)),
    put: (storeName, value) => run(storeName, 'readwrite', (s) => s.put(value)),
    delete: (storeName, key) => run(storeName, 'readwrite', (s) => s.delete(key)),
    clear: (storeName) => run(storeName, 'readwrite', (s) => s.clear()),
  };
})();
