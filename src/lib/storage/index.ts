import type { StorageRepository } from '../../types/storage';
import { LocalStorageRepository } from './localStorageRepository';

/**
 * Single source of truth for the active storage backend.
 * To migrate to a real backend later, construct that repository here instead —
 * e.g. `export const storage = new SupabaseRepository(client);`
 * Nothing else in the codebase needs to change.
 */
export const storage: StorageRepository = new LocalStorageRepository();
export { STORAGE_NS } from './localStorageRepository';

/** Well-known keys, centralized so they never drift across the app. */
export const KEYS = {
  progress: 'progress',
  theme: 'theme',
  notes: 'notes',
  favorites: 'favorites',
  streak: 'streak',
  achievements: 'achievements',
} as const;
