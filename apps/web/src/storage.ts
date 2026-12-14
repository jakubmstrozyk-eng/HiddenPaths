/**
 * Durable key-value storage for heroes, saves and settings (Jacob, 2026-12-14: on phones heroes and the autosave
 * were gone after coming back to the link). localStorage alone is fragile there: mobile browsers evict it, private
 * and embedded views block it. So every write goes to memory, localStorage AND IndexedDB, and at start the three
 * are merged; the app also asks the browser to treat its storage as persistent.
 * The API stays synchronous (like localStorage) so callers don't change; call `initStorage()` once before rendering.
 */
const DB = 'hidden-paths';
const STORE = 'kv';
const memory = new Map<string, string>();
let db: IDBDatabase | null = null;

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readAll(d: IDBDatabase): Promise<Map<string, string>> {
  return new Promise((resolve) => {
    const out = new Map<string, string>();
    try {
      const req = d.transaction(STORE, 'readonly').objectStore(STORE).openCursor();
      req.onsuccess = () => {
        const cur = req.result;
        if (cur) {
          if (typeof cur.value === 'string') out.set(String(cur.key), cur.value);
          cur.continue();
        } else resolve(out);
      };
      req.onerror = () => resolve(out);
    } catch {
      resolve(out);
    }
  });
}

function idb(fn: (s: IDBObjectStore) => void) {
  if (!db) return;
  try {
    fn(db.transaction(STORE, 'readwrite').objectStore(STORE));
  } catch {
    /* ignore */
  }
}

/** Reads the three stores and merges them; localStorage wins when both have a key, the other copy fills gaps. */
export async function initStorage(): Promise<void> {
  try {
    void navigator.storage?.persist?.();
  } catch {
    /* ignore */
  }
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const v = k === null ? null : localStorage.getItem(k);
      if (k !== null && v !== null) memory.set(k, v);
    }
  } catch {
    /* blocked */
  }
  db = await Promise.race([openDb(), new Promise<null>((r) => setTimeout(() => r(null), 1500))]);
  if (!db) return;
  const saved = await readAll(db);
  for (const [k, v] of saved) {
    if (memory.has(k)) continue;
    memory.set(k, v);
    try {
      localStorage.setItem(k, v);
    } catch {
      /* blocked */
    }
  }
  // Copy anything only localStorage had into IndexedDB, so a later eviction of one store loses nothing.
  for (const [k, v] of memory) if (saved.get(k) !== v) idb((s) => s.put(v, k));
}

export const storage = {
  getItem(key: string): string | null {
    return memory.get(key) ?? null;
  },
  setItem(key: string, value: string): boolean {
    memory.set(key, value);
    try {
      localStorage.setItem(key, value);
    } catch {
      /* blocked or full */
    }
    if (db) idb((s) => s.put(value, key));
    return true; // memory keeps it for this visit at least
  },
  removeItem(key: string): void {
    memory.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    idb((s) => s.delete(key));
  },
};
