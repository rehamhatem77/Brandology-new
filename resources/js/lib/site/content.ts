import { usePage } from '@inertiajs/react';
import type { Collections, SignMeta, SiteData } from '@/types/site';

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
export const useSignMeta = (): SignMeta =>
    useCollections().signMeta ?? { types: [], materials: [], sectors: [] };

export type {
    Block,
    Post,
    Project,
    Service,
    Sign as TranslatedSign,
} from '@/types/site';
