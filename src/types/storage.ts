/**
 * StorageRepository — the seam between the app and its persistence backend.
 *
 * Every feature reads/writes user data ONLY through this interface. The
 * current implementation is localStorage; swapping to Supabase/Firebase/a
 * custom API later means writing one new class that satisfies this contract
 * and changing a single line in the provider. No UI or hook changes required.
 *
 * The interface is async on purpose — localStorage is synchronous, but a
 * network backend is not, so we commit to Promises now to avoid a painful
 * refactor later.
 */
export interface StorageRepository {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  /** Fired when a key changes (including cross-tab). Returns an unsubscribe fn. */
  subscribe(key: string, cb: (value: unknown) => void): () => void;
  /** Wipe all app-owned keys (used by "reset progress"). */
  clearNamespace(): Promise<void>;
}
