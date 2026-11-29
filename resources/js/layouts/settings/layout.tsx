import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import { PageHeader, Panel } from '@/components/admin/ui';
import { useT } from '@/lib/admin/i18n';

const TABS = [
    ['profile', '/settings/profile'],
    ['security', '/settings/security'],
    ['appearance', '/settings/appearance'],
] as const;

/** Tabs of the signed-in person's own settings. */
export default function SettingsLayout({ children }: PropsWithChildren) {
    const t = useT();
    const path = usePage().url.split('?')[0];

    return (
        <>
            <PageHeader
                title={t('app.my_profile')}
                description={t('profile.intro')}
            />
            <nav
                aria-label={t('app.my_profile')}
                className="flex flex-wrap gap-2"
            >
                {TABS.map(([key, href]) => (
                    <Link
                        key={key}
                        href={href}
                        aria-current={path === href ? 'page' : undefined}
                        className="rounded-full border-2 border-border bg-card px-4 py-1.5 text-sm font-bold hover:border-orange aria-[current=page]:border-orange aria-[current=page]:bg-orange aria-[current=page]:text-black"
                    >
                        {t(`profile.tabs.${key}`)}
                    </Link>
                ))}
            </nav>
            <Panel className="max-w-2xl">
                <div className="space-y-10">{children}</div>
            </Panel>
        </>
    );
}
