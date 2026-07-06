import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { KEYS } from '../lib/storage';
import { useStorage } from '../hooks/useStorage';

type Theme = 'dark' | 'light';

interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
}

const Ctx = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Dark by default, per the brief.
  const { value: theme, setValue } = useStorage<Theme>(KEYS.theme, 'dark');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('light', theme === 'light');
    root.style.colorScheme = theme;
  }, [theme]);

  const toggle = () => setValue((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <Ctx.Provider value={{ theme, toggle, setTheme: setValue }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
