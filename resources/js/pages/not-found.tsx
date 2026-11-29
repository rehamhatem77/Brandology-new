import { Button, PageHero } from '@/components/site/ui';
import { useLang } from '@/lib/site/i18n';

export default function NotFoundPage({ back }: { back: string }) {
    const { __ } = useLang();
    return (
        <PageHero
            compact
            title={__('common.notFound')}
            actions={<Button to={back}>{__('common.back')}</Button>}
        />
    );
}
