const DB_NAME = 'rustlab-playground-db';
const DB_VERSION = 1;
const STORE_WASM = 'wasm-artifacts';
const STORE_SNIPPETS = 'saved-snippets';

export interface CachedWasmEntry {
  key: string;
  bytes: ArrayBuffer;
  cachedAt: number;
  byteLength: number;
}

export interface SavedSnippet {
  id: string;
  title: string;
  code: string;
  edition: '2021' | '2024';
  updatedAt: number;
}

function openPlaygroundDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_WASM)) {
        db.createObjectStore(STORE_WASM, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_SNIPPETS)) {
        db.createObjectStore(STORE_SNIPPETS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function getCachedWasmArtifact(key: string): Promise<CachedWasmEntry | null> {
  try {
    const db = await openPlaygroundDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_WASM, 'readonly');
      const req = tx.objectStore(STORE_WASM).get(key);
      req.onsuccess = () => resolve((req.result as CachedWasmEntry | undefined) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function putCachedWasmArtifact(key: string, bytes: ArrayBuffer): Promise<void> {
  try {
    const db = await openPlaygroundDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_WASM, 'readwrite');
      tx.objectStore(STORE_WASM).put({
        key,
        bytes,
        cachedAt: Date.now(),
        byteLength: bytes.byteLength,
      } satisfies CachedWasmEntry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore storage quota/private mode failures
  }
}

export async function listSavedSnippets(): Promise<SavedSnippet[]> {
  try {
    const db = await openPlaygroundDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_SNIPPETS, 'readonly');
      const req = tx.objectStore(STORE_SNIPPETS).getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedSnippet[] | undefined) ?? [];
        resolve(items.sort((a, b) => b.updatedAt - a.updatedAt));
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function saveSnippetToDb(snippet: SavedSnippet): Promise<void> {
  try {
    const db = await openPlaygroundDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_SNIPPETS, 'readwrite');
      tx.objectStore(STORE_SNIPPETS).put(snippet);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore quota failures
  }
}

export async function deleteSnippetFromDb(id: string): Promise<void> {
  try {
    const db = await openPlaygroundDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_SNIPPETS, 'readwrite');
      tx.objectStore(STORE_SNIPPETS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore quota failures
  }
}
