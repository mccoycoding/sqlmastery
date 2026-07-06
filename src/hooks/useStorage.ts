import { useCallback, useEffect, useRef, useState } from 'react';
import { storage } from '../lib/storage';

/**
 * Bridges the async StorageRepository to synchronous React state.
 *
 * - Hydrates from storage on mount (falls back to `initial` until then).
 * - Writes back on every update.
 * - Stays in sync via the repository's subscribe channel (cross-tab + same-tab).
 *
 * Because it only depends on the StorageRepository interface, this hook keeps
 * working unchanged when the backend swaps to a network service.
 */
export function useStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    let active = true;
    storage.get<T>(key).then((stored) => {
      if (active && stored !== null) setValue(stored);
      if (active) setHydrated(true);
    });
    const unsub = storage.subscribe(key, (incoming) => {
      if (incoming !== null) setValue(incoming as T);
    });
    return () => { active = false; unsub(); };
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === 'function'
          ? (next as (p: T) => T)(valueRef.current)
          : next;
      setValue(resolved);
      void storage.set(key, resolved);
    },
    [key],
  );

  return { value, setValue: update, hydrated } as const;
}
