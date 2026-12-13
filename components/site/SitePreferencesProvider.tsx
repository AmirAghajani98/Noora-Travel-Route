'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';

export type SiteTheme = 'dark' | 'light';
export type SiteLang = 'fa' | 'en';

interface SitePreferencesContextValue {
  theme: SiteTheme;
  lang: SiteLang;
  isDark: boolean;
  isEn: boolean;
  isRtl: boolean;
  setTheme: (next: SiteTheme) => void;
  toggleTheme: () => void;
  setLang: (next: SiteLang) => void;
  toggleLang: () => void;
}

const THEME_STORAGE_KEY = 'noorateam:theme';
const LANG_STORAGE_KEY = 'noorateam:lang';

const SitePreferencesContext = createContext<SitePreferencesContextValue | null>(null);

// Module-level external store so useSyncExternalStore hydrates cleanly without setState-in-effect
const listeners = new Set<() => void>();
let cachedTheme: SiteTheme | null = null;
let cachedLang: SiteLang | null = null;

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribePreferences(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      cachedTheme = event.newValue === 'light' ? 'light' : 'dark';
      notifyListeners();
    } else if (event.key === LANG_STORAGE_KEY) {
      cachedLang = event.newValue === 'en' ? 'en' : 'fa';
      notifyListeners();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function readThemeSnapshot(): SiteTheme {
  if (cachedTheme !== null) return cachedTheme;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    cachedTheme = saved === 'light' ? 'light' : 'dark';
  } catch {
    cachedTheme = 'dark';
  }
  return cachedTheme;
}

function readLangSnapshot(): SiteLang {
  if (cachedLang !== null) return cachedLang;
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    cachedLang = saved === 'en' ? 'en' : 'fa';
  } catch {
    cachedLang = 'fa';
  }
  return cachedLang;
}

const getServerTheme = (): SiteTheme => 'dark';
const getServerLang = (): SiteLang => 'fa';

function writeTheme(next: SiteTheme) {
  cachedTheme = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage access errors in restricted iframe sandboxes
  }
  notifyListeners();
}

function writeLang(next: SiteLang) {
  cachedLang = next;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // Ignore storage access errors in restricted iframe sandboxes
  }
  notifyListeners();
}

export function SitePreferencesProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribePreferences,
    readThemeSnapshot,
    getServerTheme,
  );
  const lang = useSyncExternalStore(
    subscribePreferences,
    readLangSnapshot,
    getServerLang,
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'en' ? 'ltr' : 'rtl';
  }, [lang]);

  const setTheme = useCallback((next: SiteTheme) => {
    writeTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    const current = readThemeSnapshot();
    writeTheme(current === 'dark' ? 'light' : 'dark');
  }, []);

  const setLang = useCallback((next: SiteLang) => {
    writeLang(next);
  }, []);

  const toggleLang = useCallback(() => {
    const current = readLangSnapshot();
    writeLang(current === 'fa' ? 'en' : 'fa');
  }, []);

  const value = useMemo<SitePreferencesContextValue>(
    () => ({
      theme,
      lang,
      isDark: theme === 'dark',
      isEn: lang === 'en',
      isRtl: lang === 'fa',
      setTheme,
      toggleTheme,
      setLang,
      toggleLang,
    }),
    [theme, lang, setTheme, toggleTheme, setLang, toggleLang],
  );

  return (
    <SitePreferencesContext.Provider value={value}>
      {children}
    </SitePreferencesContext.Provider>
  );
}

export function useSitePreferences(): SitePreferencesContextValue {
  const ctx = useContext(SitePreferencesContext);
  if (!ctx) {
    throw new Error('useSitePreferences must be used within SitePreferencesProvider');
  }
  return ctx;
}
