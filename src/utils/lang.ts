import { useLocation } from 'react-router-dom'

// Site languages. English is the default; a page's Chinese version lives at its English URL plus "/zh".
// For now only blog posts have one: /blog/<slug> -> /blog/<slug>/zh.
export type Lang = 'en' | 'zh'

// Language codes for <html lang>, hreflang, and giscus.
export const LANG_CODE = { en: 'en', zh: 'zh-TW' } as const satisfies Record<Lang, string>

const ZH_PATH = /\/zh\/?$/

// Language of the current page, from its URL.
export function useLang(): Lang {
  return ZH_PATH.test(useLocation().pathname) ? 'zh' : 'en'
}

// Router path of a page in the given language, from its English path.
export function pathFor(englishPath: string, lang: Lang): string {
  return lang === 'zh' ? `${englishPath.replace(/\/$/, '')}/zh` : englishPath
}

// Absolute URL of a router path, for hreflang links. Uses the real site even while prerendering on localhost, and
// a trailing slash because prerendered pages are <path>/index.html, which GitHub Pages serves at <path>/.
const SITE_ORIGIN = import.meta.env.DEV ? window.location.origin : 'https://note35.github.io'
export function absoluteUrl(path: string): string {
  return `${SITE_ORIGIN}${import.meta.env.BASE_URL.replace(/\/$/, '')}${path.replace(/\/?$/, '/')}`
}
