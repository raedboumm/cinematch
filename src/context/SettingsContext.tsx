import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translate, type Lang } from '../lib/i18n';
import { setTmdbLang } from '../lib/tmdb';

interface Settings {
  lang: Lang;
  setLang: (l: Lang) => void;
  dark: boolean;
  setDark: (d: boolean) => void;
  t: (key: string) => string;
}

const Ctx = createContext<Settings>(null as unknown as Settings);

const read = (k: string) => {
  try { return localStorage.getItem(k); } catch { return null; }
};
const write = (k: string, v: string) => {
  try { localStorage.setItem(k, v); } catch { /* private mode */ }
};

const initialLang = (): Lang => {
  const saved = read('cm.lang') as Lang | null;
  if (saved === 'en' || saved === 'fr' || saved === 'ar') return saved;
  const nav = navigator.language.slice(0, 2);
  return nav === 'fr' ? 'fr' : nav === 'ar' ? 'ar' : 'en';
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [dark, setDarkState] = useState<boolean>(() => read('cm.dark') !== '0');

  setTmdbLang(lang);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    write('cm.lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('ion-palette-dark', dark);
    document.documentElement.classList.toggle('cm-light', !dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0b0614' : '#f6f2fb');
    write('cm.dark', dark ? '1' : '0');
  }, [dark]);

  const t = useCallback((key: string) => translate(lang, key), [lang]);

  return (
    <Ctx.Provider value={{ lang, setLang: setLangState, dark, setDark: setDarkState, t }}>
      {children}
    </Ctx.Provider>
  );
};

export const useSettings = () => useContext(Ctx);
