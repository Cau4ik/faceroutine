const DB_NAME = 'faceroutine'
export const STORES = ['water', 'sleep', 'habits', 'completions', 'settings', 'photos'] as const
export type StoreName = (typeof STORES)[number]

let dbp: Promise<IDBDatabase> | undefined
function open() {
  return (dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 2) // v2: photos store (upgrade only adds missing stores)
    req.onupgradeneeded = () => {
      for (const s of STORES)
        if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s, { keyPath: 'id' })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  }))
}

async function run<T>(store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await open()
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(store, mode)
    const req = fn(tx.objectStore(store))
    tx.oncomplete = () => resolve(req.result)
    tx.onerror = tx.onabort = () => reject(tx.error ?? req.error)
  })
}

export const db = {
  getAll: <T>(s: StoreName) => run<T[]>(s, 'readonly', (o) => o.getAll()),
  put: <T>(s: StoreName, v: T) => run(s, 'readwrite', (o) => o.put(v)),
  remove: (s: StoreName, id: string) => run(s, 'readwrite', (o) => o.delete(id)),
  clear: (s: StoreName) => run(s, 'readwrite', (o) => o.clear()),
}
