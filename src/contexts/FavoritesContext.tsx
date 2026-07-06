import { createContext, useContext, useCallback, useMemo, type ReactNode } from 'react';
import { KEYS } from '../lib/storage';
import { useStorage } from '../hooks/useStorage';

/** A per-lesson note. */
export interface LessonNote {
  slug: string;
  text: string;
  updatedAt: string;
}

interface FavoritesState {
  favorites: string[];              // lesson slugs
  notes: Record<string, LessonNote>; // slug -> note
}

interface FavoritesCtx {
  favorites: string[];
  isFavorite: (slug: string) => boolean;
  toggleFavorite: (slug: string) => void;
  notes: Record<string, LessonNote>;
  getNote: (slug: string) => string;
  setNote: (slug: string, text: string) => void;
  reset: () => void;
}

const EMPTY: FavoritesState = { favorites: [], notes: {} };
const Ctx = createContext<FavoritesCtx | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { value, setValue } = useStorage<FavoritesState>(KEYS.favorites, EMPTY);

  const toggleFavorite = useCallback((slug: string) => {
    setValue((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(slug)
        ? prev.favorites.filter((s) => s !== slug)
        : [...prev.favorites, slug],
    }));
  }, [setValue]);

  const setNote = useCallback((slug: string, text: string) => {
    setValue((prev) => {
      const notes = { ...prev.notes };
      if (text.trim() === '') delete notes[slug];
      else notes[slug] = { slug, text, updatedAt: new Date().toISOString() };
      return { ...prev, notes };
    });
  }, [setValue]);

  const api = useMemo<FavoritesCtx>(() => ({
    favorites: value.favorites,
    isFavorite: (slug) => value.favorites.includes(slug),
    toggleFavorite,
    notes: value.notes,
    getNote: (slug) => value.notes[slug]?.text ?? '',
    setNote,
    reset: () => setValue(EMPTY),
  }), [value, toggleFavorite, setNote, setValue]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useFavorites() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}
