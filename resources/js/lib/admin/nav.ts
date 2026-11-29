import {
    BadgeCheck,
    Briefcase,
    Building2,
    FileStack,
    FolderTree,
    Images,
    Inbox,
    Languages,
    LayoutDashboard,
    Menu,
    Newspaper,
    Palette,
    Quote,
    ReceiptText,
    Settings2,
    ShieldCheck,
    Sparkles,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface AdminLink {
    /** translation key under admin.nav */
    key: string;
    href: string;
    icon: LucideIcon;
    /** any one of these permissions shows the link; none means everyone */
    can?: string[];
    badge?: 'messages' | 'quotes';
}

export interface AdminGroup {
    key: string;
    links: AdminLink[];
}

const link = (
    key: string,
    href: string,
    icon: LucideIcon,
    can?: string,
    badge?: AdminLink['badge'],
): AdminLink => ({
    key,
    href,
    icon,
    can: can ? can.split(',') : undefined,
    badge,
});

export const ADMIN_NAV: AdminGroup[] = [
    {
        key: 'overview',
        links: [link('dashboard', '/dashboard', LayoutDashboard)],
    },
    {
        key: 'inbox',
        links: [
            link(
                'messages',
                '/admin/messages',
                Inbox,
                'inbox.manage',
                'messages',
            ),
            link(
                'quotes',
                '/admin/quotes',
                ReceiptText,
                'inbox.manage',
                'quotes',
            ),
        ],
    },
    {
        key: 'catalogue',
        links: [
            link('services', '/admin/services', Sparkles, 'catalog.manage'),
            link('projects', '/admin/projects', Briefcase, 'catalog.manage'),
            link('signs', '/admin/signs', BadgeCheck, 'catalog.manage'),
            link('clients', '/admin/clients', Building2, 'catalog.manage'),
            link(
                'testimonials',
                '/admin/testimonials',
                Quote,
                'catalog.manage',
            ),
            link(
                'categories',
                '/admin/categories',
                FolderTree,
                'catalog.manage,blog.manage',
            ),
        ],
    },
    {
        key: 'content',
        links: [
            link('pages', '/admin/pages', FileStack, 'pages.manage'),
            link('posts', '/admin/posts', Newspaper, 'blog.manage'),
            link('menus', '/admin/menu-items', Menu, 'pages.manage'),
            link('media', '/admin/media', Images, 'media.manage'),
            link(
                'translations',
                '/admin/translations',
                Languages,
                'translations.manage',
            ),
        ],
    },
    {
        key: 'system',
        links: [
            link(
                'settings',
                '/admin/settings/general',
                Settings2,
                'settings.manage',
            ),
            link(
                'appearance',
                '/admin/settings/appearance',
                Palette,
                'appearance.manage',
            ),
            link('users', '/admin/users', Users, 'users.manage'),
            link('roles', '/admin/roles', ShieldCheck, 'users.manage'),
        ],
    },
];

/** The menu entry the current address belongs to. */
export function currentLink(url: string): AdminLink | undefined {
    const path = url.split(/[?#]/)[0];
    const links = ADMIN_NAV.flatMap((g) => g.links);

    return (
        links.find((l) => l.href === path) ??
        links.find((l) => path.startsWith(`${l.href}/`)) ??
        (path.startsWith('/admin/settings/')
            ? links.find((l) => l.key === 'settings')
            : undefined)
    );
}
