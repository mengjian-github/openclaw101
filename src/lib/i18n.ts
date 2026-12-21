import en from '@/locales/en.json';
import zh from '@/locales/zh.json';

export type Locale = 'en' | 'zh';

export const locales: Locale[] = ['en', 'zh'];
export const defaultLocale: Locale = 'en';

const dictionaries = {
  en,
  zh,
};

export type Dictionary = typeof en;

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return isLocale(locale) ? dictionaries[locale] : dictionaries[defaultLocale];
}

/**
 * Normalize a route so the server prerender and the client hydration resolve
 * the same path. A static export is served as `/index.html`, with or without a
 * trailing slash, and possibly percent-encoded; every one of those forms has to
 * map to one canonical pathname so the first client render matches the HTML.
 */
export function normalizePathname(pathname: string | null | undefined): string {
  if (!pathname) return '/';

  // Drop any query string or hash; usePathname() never returns them, but a
  // caller may pass a full location.
  let path = pathname.split(/[?#]/)[0];

  try {
    path = decodeURIComponent(path);
  } catch {
    // Keep the raw value when it is not valid percent-encoding.
  }

  if (!path.startsWith('/')) path = `/${path}`;
  path = path.replace(/\/{2,}/g, '/');

  // `/index.html`, `/index.htm` and `/index` are the exported document of the
  // directory that contains them.
  path = path.replace(/(^|\/)index(\.html?)?$/i, '$1');

  // Drop trailing slashes, but keep the root.
  if (path.length > 1) path = path.replace(/\/+$/, '');

  return path || '/';
}

export function getLocaleFromPath(pathname: string | null | undefined): Locale {
  const segments = normalizePathname(pathname).split('/').filter(Boolean);
  const firstSegment = segments[0];
  if (isLocale(firstSegment)) {
    return firstSegment;
  }
  return defaultLocale;
}

export function getLocalizedPath(path: string | null | undefined, locale: Locale): string {
  const raw = path || '/';
  const parts = raw.match(/^([^?#]*)([?#].*)?$/);
  const pathPart = parts ? parts[1] : raw;
  const suffix = parts && parts[2] ? parts[2] : '';

  // Remove any existing locale prefix
  const cleanPath = normalizePathname(pathPart).replace(/^\/(en|zh)(?=\/|$)/, '') || '/';

  // Default locale doesn't need prefix
  if (locale === defaultLocale) {
    return `${cleanPath}${suffix}`;
  }

  // Add locale prefix
  return `/${locale}${cleanPath === '/' ? '' : cleanPath}${suffix}`;
}

export const localeNames: Record<Locale, string> = {
  en: 'English',
  zh: '中文',
};

export const localeFlags: Record<Locale, string> = {
  en: '🇺🇸',
  zh: '🇨🇳',
};
