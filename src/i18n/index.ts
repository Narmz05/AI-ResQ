/**
 * i18n/index.ts — FIX 4
 * =====================
 * Initialises i18next with English, Hindi and Tamil translations.
 * The active language is driven by useLanguageStore (persisted to AsyncStorage)
 * so the choice survives app restarts.
 *
 * Usage in any component:
 *   import { useTranslation } from 'react-i18next';
 *   const { t } = useTranslation();
 *   <Text>{t('startListening')}</Text>
 *
 * To change language programmatically (SettingsScreen):
 *   import i18n from '../i18n';
 *   import { useLanguageStore } from '../stores';
 *   const setLang = useLanguageStore(s => s.setLanguage);
 *   setLang('hi');
 *   i18n.changeLanguage('hi');
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import hi from './locales/hi.json';
import ta from './locales/ta.json';

const resources = {
  en: { translation: en },
  hi: { translation: hi },
  ta: { translation: ta },
};

// Read persisted language synchronously from the module-level store state.
// AsyncStorage is async, but zustand/persist hydrates synchronously from its
// in-memory cache for the very first read after app launch.
function getPersistedLanguage(): 'en' | 'hi' | 'ta' {
  try {
    // Dynamically imported to avoid a circular dependency at module load time
    const { useLanguageStore } = require('../stores');
    const lang = useLanguageStore.getState().language;
    if (['en', 'hi', 'ta'].includes(lang)) return lang as 'en' | 'hi' | 'ta';
  } catch (_) {}
  return 'en';
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getPersistedLanguage(),
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    // Disable async loading — all translations are bundled
    initImmediate: true,
  });

export default i18n;
