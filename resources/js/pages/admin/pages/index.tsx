import { Link, router, useForm } from '@inertiajs/react';
import { ExternalLink, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { FieldInput, setIn } from '@/components/admin/fields';
import type { Errors } from '@/components/admin/fields';
import {
    ConfirmDelete,
    PageHeader,
    Panel,
    PILL,
    StatusBadge,
} from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import { useT } from '@/lib/admin/i18n';

interface PageRow {
    id: number;
    title: string;
    path: string;
    isSystem: boolean;
    status: string;
    sections: number;
    updated: string;
}

function NewPage({ onCancel }: { onCancel: () => void }) {
    const t = useT();
    const form = useForm<Record<string, any>>({
        slug: '',
        translations: { en: { title: '' }, ar: { title: '' } },
    });
    const errors = form.errors as Errors;
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/pages');
    };
    const field = (path: string, name: string, type = 'text', dir?: 'rtl') => (
        <FieldInput
            field={{ name, type, required: path !== 'translations.ar.title' }}
            path={path}
            errors={errors}
            dir={dir}
            value={path
                .split('.')
                .reduce<any>((node, part) => node?.[part], form.data)}
            onChange={(v) =>
                form.setData((d: Record<string, any>) => setIn(d, path, v))
            }
        />
    );

    return (
        <Panel title={t('pages.new')} description={t('pages.new_help')}>
            <form onSubmit={submit} noValidate className="grid gap-4">
                <div className="grid gap-4 md:grid-cols-3">
                    {field('translations.en.title', 'title_en')}
                    {field('translations.ar.title', 'title_ar', 'text', 'rtl')}
                    {field('slug', 'slug', 'slug')}
                </div>
                <div className="flex gap-2">
                    <Button className={PILL} disabled={form.processing}>
                        {t('actions.create')}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        className={PILL}
                        onClick={onCancel}
                    >
                        {t('actions.cancel')}
                    </Button>
                </div>
            </form>
        </Panel>
    );
}

export default function Pages({ pages }: { pages: PageRow[] }) {
    const t = useT();
    const [adding, setAdding] = useState(false);

    return (
        <>
            <PageHeader
                title={t('nav.pages')}
                description={t('pages.help')}
                actions={
                    <Button className={PILL} onClick={() => setAdding(true)}>
                        <Plus />
                        {t('pages.new')}
                    </Button>
                }
            />
            {adding && <NewPage onCancel={() => setAdding(false)} />}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {pages.map((page) => (
                    <Panel key={page.id} className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h2 className="truncate font-display text-lg font-extrabold rtl:font-arabic">
                                    {page.title}
                                </h2>
                                <code
                                    dir="ltr"
                                    className="font-mono text-xs text-muted-foreground"
                                >
                                    {page.path}
                                </code>
                            </div>
                            <StatusBadge value={page.status} />
                        </div>
                        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                            {t('pages.sections', { count: page.sections })} ·{' '}
                            {page.updated}
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                            <Button asChild size="sm" className={PILL}>
                                <Link href={`/admin/pages/${page.id}/edit`}>
                                    <Pencil />
                                    {t('pages.edit_content')}
                                </Link>
                            </Button>
                            {page.status === 'published' && (
                                <Button
                                    asChild
                                    variant="outline"
                                    size="icon"
                                    className="size-8 rounded-full"
                                >
                                    <a
                                        href={page.path}
                                        target="_blank"
                                        rel="noopener"
                                        aria-label={t('app.view_site')}
                                    >
                                        <ExternalLink />
                                    </a>
                                </Button>
                            )}
                            {page.isSystem ? (
                                <span
                                    className="ms-auto text-muted-foreground"
                                    title={t('pages.system')}
                                >
                                    <Lock
                                        className="size-4"
                                        aria-label={t('pages.system')}
                                    />
                                </span>
                            ) : (
                                <ConfirmDelete
                                    name={page.title}
                                    onConfirm={() =>
                                        router.delete(`/admin/pages/${page.id}`)
                                    }
                                    trigger={
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="ms-auto size-8 rounded-full text-destructive"
                                            aria-label={t('actions.delete')}
                                        >
                                            <Trash2 />
                                        </Button>
                                    }
                                />
                            )}
                        </div>
                    </Panel>
                ))}
            </div>
        </>
    );
}
