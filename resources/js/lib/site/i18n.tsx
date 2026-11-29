import { usePage } from '@inertiajs/react';
import { createContext, useContext, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Lang } from '@/types/site';

type Replace = Record<string, string | number>;

export interface LangApi {
    lang: Lang;
    ar: boolean;
    /**
     * A line from lang/{locale}, e.g. __('nav.home') or __('home.stats').
     * Like Laravel's helper it fills :placeholders, and returns the key itself when a line is missing.
     */
    __: <T = string>(key: string, replace?: Replace) => T;
    /** Pluralised line using Laravel's "{1} …|[2,*] …" syntax; :count is filled in. */
    choice: (key: string, count: number, replace?: Replace) => string;
    to: (path: string) => string;
    otherHref: string;
    date: (d: string) => string;
}

const LangContext = createContext<LangApi>(null as unknown as LangApi);

const fill = (line: string, replace: Replace = {}) =>
    Object.entries(replace).reduce(
        (out, [name, value]) => out.replaceAll(`:${name}`, String(value)),
        line,
    );

/** Picks the segment of a Laravel plural line that matches `count`. */
function plural(line: string, count: number): string {
    const segments = line.split('|');
    for (const segment of segments) {
        const exact = segment.match(/^\{(\d+)\}\s*(.*)$/s);
        if (exact && Number(exact[1]) === count) return exact[2];
        const range = segment.match(/^\[(\d+),\s*(\d+|\*)\]\s*(.*)$/s);
        if (
            range &&
            count >= Number(range[1]) &&
            (range[2] === '*' || count <= Number(range[2]))
        ) {
            return range[3];
        }
    }
    return segments[segments.length - 1];
}

/** Language of the public site. Laravel decides it (SetLocale) and shares the lines the page needs. */
export function LangProvider({ children }: { children: ReactNode }) {
    const { url, props } = usePage();
    const [pathname, search = ''] = url.split(/(?=\?)/);
    const lang: Lang = props.locale === 'ar' ? 'ar' : 'en';
    const translations = props.translations as Record<string, unknown>;

    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    }, [lang]);
    // Leaving the site layout (e.g. to the dashboard) hands the document back to the app defaults.
    useEffect(
        () => () => {
            document.documentElement.lang = 'en';
            document.documentElement.dir = 'ltr';
        },
        [],
    );

    const value = useMemo<LangApi>(() => {
        const clean = pathname.split('#')[0];
        const bare = lang === 'ar' ? clean.replace(/^\/ar/, '') || '/' : clean;
        const line = (key: string): unknown =>
            key
                .split('.')
                .reduce<unknown>(
                    (node, part) =>
                        (node as Record<string, unknown> | undefined)?.[part],
                    translations,
                );
        return {
            lang,
            ar: lang === 'ar',
            __: <T,>(key: string, replace?: Replace) => {
                const found = line(key);
                if (found === undefined) {
                    if (import.meta.env.DEV) {
                        console.warn(`Missing translation: ${key}`);
                    }
                    return key as T;
                }
                return (
                    typeof found === 'string' ? fill(found, replace) : found
                ) as T;
            },
            choice: (key, count, replace) => {
                const found = line(key);
                return typeof found === 'string'
                    ? fill(plural(found, count), { count, ...replace })
                    : key;
            },
            to: (path) =>
                lang === 'ar' ? `/ar${path === '/' ? '' : path}` : path,
            otherHref:
                (lang === 'ar' ? bare : `/ar${bare === '/' ? '' : bare}`) +
                search,
            date: (d) =>
                new Date(d + 'T00:00:00').toLocaleDateString(
                    lang === 'ar' ? 'ar-EG' : 'en-GB',
                    { day: 'numeric', month: 'short', year: 'numeric' },
                ),
        };
    }, [lang, pathname, search, translations]);

    return (
        <LangContext.Provider value={value}>{children}</LangContext.Provider>
    );
}

export const useLang = () => useContext(LangContext);
