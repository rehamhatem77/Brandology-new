import { usePage } from '@inertiajs/react';
import { useCallback } from 'react';

/**
 * Dashboard wording: the "admin" translation group from the database, in the signed-in
 * person's language. t('nav.dashboard'), t('table.showing', { from: 1 }).
 */
export function useT() {
    const translations = usePage().props.translations as
        | { admin?: Record<string, unknown> }
        | undefined;

    return useCallback(
        (key: string, replace: Record<string, string | number> = {}) => {
            const found = key
                .split('.')
                .reduce<unknown>(
                    (node, part) =>
                        (node as Record<string, unknown> | undefined)?.[part],
                    translations?.admin,
                );
            if (typeof found !== 'string') return key.split('.').at(-1) ?? key;

            return Object.entries(replace).reduce(
                (line, [name, value]) =>
                    line.replaceAll(`:${name}`, String(value)),
                found,
            );
        },
        [translations],
    );
}

/** The dashboard's language: forms open on that tab. */
export const useLocale = () => (usePage().props.locale as string) ?? 'en';

export const useDir = () =>
    (usePage().props.direction as 'ltr' | 'rtl') ?? 'ltr';
