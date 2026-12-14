// @ts-nocheck
import * as FF from 'fp-ts/function';
import moment from 'moment';
import React from 'react';
import intl from 'react-intl-universal';
import rtlDetect from 'rtl-detect';
import { setLocale } from 'yup';
import { useWatchImmediate } from '../hooks';
import { AppIntlProvider } from './AppIntlProvider';
import { withDashboardActions } from '@/containers/Dashboard/withDashboardActions';
import { useSplashLoading } from '@/hooks/state';
import {
  getMessageLocale,
  getMomentLocale,
  SUPPORTED_LOCALES,
} from '@/lang/config';

/**
 * Retrieve the current local.
 */
function getCurrentLocal() {
  let currentLocale = intl.determineLocale({
    urlLocaleKey: 'lang',
    cookieLocaleKey: 'locale',
    localStorageLocaleKey: 'lang',
  });
  if (!SUPPORTED_LOCALES.includes(currentLocale)) {
    currentLocale = 'en';
  }
  return currentLocale;
}

/**
 * Loads the localization data of the given locale.
 */
async function loadLocales(currentLocale) {
  return await import(`../lang/${currentLocale}/index.json`).then(
    (module) => module.default,
  );
}

/**
 * Loads the localization data of yup validation library.
 */
async function loadYupLocales(currentLocale) {
  return await import(`../lang/${currentLocale}/locale.tsx`).then(
    (module) => module.locale,
  );
}

/**
 * Dynamically loads the moment.js locale bundle for the given locale.
 */
async function loadMomentLocale(currentLocale) {
  if (currentLocale === 'ar') {
    // Use the ES module locale so Vite loads it into the app's Moment instance.
    await import('moment/dist/locale/ar-ly');
  }
}

/**
 * Sets the document language and direction for every supported locale.
 */
function useDocumentDirectionModifier(locale, isRTL) {
  React.useEffect(
    /** Applies the active locale to the document, including left-to-right languages. */
    () => {
      document.documentElement.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
      document.documentElement.setAttribute('lang', locale);
    },
    [isRTL, locale],
  );
}

/**
 * Loads application locales of the given current locale.
 * @param {string} currentLocale
 * @returns {{ isLoading: boolean }}
 */
function useAppLoadLocales(currentLocale) {
  const [startLoading, stopLoading] = useSplashLoading();
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(
    /** Loads the active catalog together with the English fallback. */
    () => {
      Promise.all([loadLocales(currentLocale), loadLocales('en')])
        .then(
          /** Initializes messages with an English fallback for untranslated keys. */
          ([results, english]) => {
            // ICU formats interpolated counts using this locale's numbering system.
            const messageLocale = getMessageLocale(currentLocale);
            return intl.init({
              currentLocale: messageLocale,
              fallbackLocale: 'en',
              locales: {
                en: english,
                [messageLocale]: results,
              },
            });
          },
        )
        .then(
          /** Loads any date locale required by the selected language. */
          () => loadMomentLocale(currentLocale),
        )
        .then(
          /** Finishes initialization after date formatting is configured. */
          () => {
            moment.locale(getMomentLocale(currentLocale));
            setIsLoading(false);
          },
        );
    },
    [currentLocale, stopLoading],
  );

  // Watches the value to start/stop splash screen.
  useWatchImmediate(
    (value) => (value ? startLoading() : stopLoading()),
    isLoading,
  );
  return { isLoading };
}

/**
 * Loads application yup locales based on the given current locale.
 * @param {string} currentLocale
 * @returns {{ isLoading: boolean }}
 */
function useAppYupLoadLocales(currentLocale) {
  const [startLoading, stopLoading] = useSplashLoading();
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    loadYupLocales(currentLocale)
      .then((results) => {
        setLocale(results);
        setIsLoading(false);
      })
      .then(() => {});
  }, [currentLocale, stopLoading]);

  // Watches the valiue to start/stop splash screen.
  useWatchImmediate(
    (value) => (value ? startLoading() : stopLoading()),
    isLoading,
  );
  return { isLoading };
}

/**
 * Application Intl loader.
 */
function AppIntlLoader({ children }) {
  // Retrieve the current locale.
  const currentLocale = getCurrentLocal();

  // Detarmines the document direction based on the given locale.
  const isRTL = rtlDetect.isRtlLang(currentLocale);

  // Modifies the html document direction
  useDocumentDirectionModifier(currentLocale, isRTL);

  // Loads yup localization of the given locale.
  const { isLoading: isAppYupLocalesLoading } =
    useAppYupLoadLocales(currentLocale);

  // Loads application locales of the given locale.
  const { isLoading: isAppLocalesLoading } = useAppLoadLocales(currentLocale);

  // Detarmines whether the app locales loading.
  const isLoading = isAppYupLocalesLoading || isAppLocalesLoading;

  return (
    <AppIntlProvider currentLocale={currentLocale} isRTL={isRTL}>
      {isLoading ? null : children}
    </AppIntlProvider>
  );
}

export default FF.pipe(AppIntlLoader, withDashboardActions);
