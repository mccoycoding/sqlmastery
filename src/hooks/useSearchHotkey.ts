import { useEffect } from 'react';

/**
 * Focuses a search input when the user presses Ctrl/Cmd + K, matching the
 * shortcut documented in Settings. Pass a ref to the input to focus.
 */
export function useSearchHotkey(ref: React.RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ref]);
}
