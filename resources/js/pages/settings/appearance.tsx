import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';
import { useT } from '@/lib/admin/i18n';

export default function Appearance() {
    const t = useT();

    return (
        <>
            <Head title={t('profile.tabs.appearance')} />

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title={t('profile.tabs.appearance')}
                    description={t('profile.appearance_help')}
                />
                <AppearanceTabs />
            </div>
        </>
    );
}
