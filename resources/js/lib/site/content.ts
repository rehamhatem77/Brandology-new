import { usePage } from '@inertiajs/react';
import type {
    Collections,
    SignMeta,
    SignPage,
    SiteData,
} from '@/types/site';

/*
 * Reading the database content Laravel sends with each page, already in the right language.
 */

/** Header, footer, services, settings and appearance: present on every public page. */
export const useSite = () => usePage().props.site as SiteData;

/** The lists the sections of this page asked for. */
export const useCollections = () =>
    (usePage().props.collections ?? {}) as Collections;

export const useServices = () => useSite().services;
export const useProjects = () => useCollections().projects ?? [];
export const usePosts = () => useCollections().posts ?? [];
export const useSigns = () => useCollections().signs ?? [];
export const useSignPage = (): SignPage => {
    const { signPage, signs = [] } = useCollections();
    return (
        signPage ?? {
            current: 1,
            last: 1,
            total: signs.length,
            all: signs.length,
            perPage: signs.length || 1,
            filters: { type: [], mat: [], sec: [] },
        }
    );
};
export const useSignMeta = (): SignMeta =>
    useCollections().signMeta ?? { types: [], materials: [], sectors: [] };

export type {
    Block,
    Post,
    Project,
    Service,
    Sign as TranslatedSign,
} from '@/types/site';
