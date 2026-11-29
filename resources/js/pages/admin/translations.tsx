import { Link, router } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { useState } from 'react';
import {
    CONTROL,
    Empty,
    PageHeader,
    Pagination,
    Panel,
    PILL,
    SearchBox,
} from '@/components/admin/ui';
import type { Paginated } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import { useT } from '@/lib/admin/i18n';
import { cn } from '@/lib/utils';

interface Row {
    group: string;
    key: string;
    values: Record<'en' | 'ar', string>;
}

interface Props {
    groups: string[];
    group: string;
    search: string;
    rows: Paginated<Row>;
}

function Editor({ rows }: { rows: Paginated<Row> }) {
    const t = useT();
    const [edits, setEdits] = useState<Record<string, Row>>({});
    const [busy, setBusy] = useState(false);
    const changed = Object.values(edits);

    const save = () =>
        router.put(
            '/admin/translations',
            { rows: changed.map((r) => ({ ...r })) },
            {
                preserveScroll: true,
                onStart: () => setBusy(true),
                onFinish: () => setBusy(false),
                onSuccess: () => setEdits({}),
            },
        );

    if (!rows.data.length) return <Empty text={t('table.empty')} />;

    return (
        <>
            <div className="grid gap-3">
                {rows.data.map((row) => {
                    const id = `${row.group}.${row.key}`;
                    const current = edits[id] ?? row;
                    return (
                        <fieldset
                            key={id}
                            className={cn(
                                'grid gap-2 rounded-[10px] border p-3 md:grid-cols-2',
                                edits[id] ? 'border-orange' : 'border-border',
                            )}
                        >
                            <legend
                                dir="ltr"
                                className="px-1 font-mono text-xs text-muted-foreground"
                            >
                                {id}
                            </legend>
                            {(['en', 'ar'] as const).map((locale) => (
                                <textarea
                                    key={locale}
                                    dir={locale === 'ar' ? 'rtl' : 'ltr'}
                                    lang={locale}
                                    rows={current.values.en.length > 80 ? 3 : 1}
                                    aria-label={`${id} — ${t(`languages.${locale}`)}`}
                                    className={cn(CONTROL, 'h-auto py-2')}
                                    value={current.values[locale]}
                                    onChange={(e) =>
                                        setEdits((all) => ({
                                            ...all,
                                            [id]: {
                                                ...current,
                                                values: {
                                                    ...current.values,
                                                    [locale]: e.target.value,
                                                },
                                            },
                                        }))
                                    }
                                />
                            ))}
                        </fieldset>
                    );
                })}
            </div>
            {changed.length > 0 && (
                <div className="sticky bottom-4 mt-4 flex justify-end">
                    <Button
                        className={cn(PILL, 'shadow-lg')}
                        disabled={busy}
                        onClick={save}
                    >
                        <Save />
                        {t('translations.save', { count: changed.length })}
                    </Button>
                </div>
            )}
        </>
    );
}

export default function Translations({ groups, group, search, rows }: Props) {
    const t = useT();

    return (
        <>
            <PageHeader
                title={t('nav.translations')}
                description={t('translations.help')}
            />
            <nav
                aria-label={t('fields.group')}
                className="flex flex-wrap gap-2"
            >
                {groups.map((g) => (
                    <Link
                        key={g}
                        href={`/admin/translations?group=${g}`}
                        aria-current={
                            !search && g === group ? 'page' : undefined
                        }
                        className="rounded-full border-2 border-border bg-card px-4 py-1.5 text-sm font-bold hover:border-orange aria-[current=page]:border-orange aria-[current=page]:bg-orange aria-[current=page]:text-black"
                    >
                        {t(`translations.groups.${g}`)}
                    </Link>
                ))}
            </nav>
            <Panel>
                <div className="mb-4">
                    <SearchBox key={group} value={search} query={{ group }} />
                </div>
                {/* a new list starts without unsaved edits */}
                <Editor
                    key={`${group}-${search}-${rows.current_page}`}
                    rows={rows}
                />
                <Pagination page={rows} />
            </Panel>
        </>
    );
}
