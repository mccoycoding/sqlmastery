import type { StorageRepository } from '../../types/storage';

export const STORAGE_NS = 'sqlmastery:'; // namespace prevents collisions
const NS = STORAGE_NS;

/**
 * localStorage-backed implementation of StorageRepository.
 *
 * Notes:
 *  - Async signatures wrap synchronous localStorage so the interface stays
 *    backend-agnostic (see StorageRepository docs).
 *  - Cross-tab reactivity comes free via the native `storage` event; same-tab
 *    changes are broadcast manually since that event does not fire in the
 *    originating tab.
 */
export class LocalStorageRepository implements StorageRepository {
  private listeners = new Map<string, Set<(v: unknown) => void>>();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (!e.key || !e.key.startsWith(NS)) return;
        const bare = e.key.slice(NS.length);
        const parsed = e.newValue ? safeParse(e.newValue) : null;
        this.emit(bare, parsed);
      });
    }
  }

  async get<T>(key: string): Promise<T | null> {
    const raw = localStorage.getItem(NS + key);
    return raw ? (safeParse(raw) as T) : null;
  }

  async set<T>(key: string, value: T): Promise<void> {
    localStorage.setItem(NS + key, JSON.stringify(value));
    this.emit(key, value); // same-tab notification
  }

  async remove(key: string): Promise<void> {
    localStorage.removeItem(NS + key);
    this.emit(key, null);
  }

  subscribe(key: string, cb: (v: unknown) => void): () => void {
    if (!this.listeners.has(key)) this.listeners.set(key, new Set());
    this.listeners.get(key)!.add(cb);
    return () => this.listeners.get(key)?.delete(cb);
  }

  async clearNamespace(): Promise<void> {
    const toRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(NS)) toRemove.push(k);
    }
    toRemove.forEach((k) => {
      localStorage.removeItem(k);
      this.emit(k.slice(NS.length), null);
    });
  }

  private emit(key: string, value: unknown) {
    this.listeners.get(key)?.forEach((cb) => cb(value));
  }
}

function safeParse(raw: string): unknown {
  try { return JSON.parse(raw); } catch { return null; }
}
