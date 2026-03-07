'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations } from './translations';

const LanguageContext = createContext();

const SUPPORTED_LOCALES = ['en', 'fr', 'it'];
const DEFAULT_LOCALE = 'en';
const STORAGE_KEY = 'h4ss-locale';

export function LanguageProvider({ children }) {
    const [locale, setLocaleState] = useState(DEFAULT_LOCALE);

    // Load saved preference on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved && SUPPORTED_LOCALES.includes(saved)) {
                setLocaleState(saved);
            }
        } catch {
            // localStorage not available (SSR or privacy mode)
        }
    }, []);

    const setLocale = useCallback((newLocale) => {
        if (SUPPORTED_LOCALES.includes(newLocale)) {
            setLocaleState(newLocale);
            try {
                localStorage.setItem(STORAGE_KEY, newLocale);
            } catch {
                // ignore
            }
            // Update the html lang attribute
            document.documentElement.lang = newLocale;
        }
    }, []);

    /**
     * Translation function.
     * Supports placeholder interpolation: t('key', { count: 5, tag: 'web' })
     * Placeholders are {name} in the translation string.
     */
    const t = useCallback(
        (key, params) => {
            const dict = translations[locale] || translations[DEFAULT_LOCALE];
            let str = dict[key] || translations[DEFAULT_LOCALE][key] || key;

            if (params) {
                Object.entries(params).forEach(([k, v]) => {
                    str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
                });
            }

            return str;
        },
        [locale]
    );

    return (
        <LanguageContext.Provider value={{ locale, setLocale, t, SUPPORTED_LOCALES }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return ctx;
}
