import { Link, router, useForm } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    ExternalLink,
    Eye,
    EyeOff,
    GripVertical,
    Plus,
    Save,
    Settings2,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
    FieldInput,
    SeoFields,
    setIn,
    TranslatedFields,
} from '@/components/admin/fields';
import type { Errors, FieldDef } from '@/components/admin/fields';
import { MediaPreviews } from '@/components/admin/media';
import {
    ConfirmDelete,
    CONTROL,
    Empty,
    LocaleTabs,
    PageHeader,
    Panel,
    PILL,
} from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useLocale, useT } from '@/lib/admin/i18n';
import { cn } from '@/lib/utils';

interface Section {
    id: number;
    type: string;
    is_active: boolean;
    settings: Record<string, any>;
    translations: Record<string, Record<string, any>>;
}

interface Props {
    page: {
        id: number;
        slug: string;
        path: string;
        isSystem: boolean;
        status: string;
        translations: Record<string, Record<string, any>>;
        seo: Record<string, Record<string, any>>;
    };
    sections: Section[];
    types: Record<string, { content: FieldDef[]; settings: FieldDef[] }>;
    media: Record<number, string>;
}

function SaveButton({ busy }: { busy: boolean }) {
    const t = useT();

    return (
        <Button type="submit" className={PILL} disabled={busy}>
            {busy ? <Spinner /> : <Save />}
            {t('actions.save')}
        </Button>
    );
}

function SectionForm({
    pageId,
    section,
    definition,
    locale,
    setLocale,
}: {
    pageId: number;
    section: Section;
    definition: Props['types'][string];
    locale: string;
    setLocale: (l: string) => void;
}) {
    const t = useT();
    const form = useForm<Record<string, any>>({
        ...section.settings,
        is_active: section.is_active,
        translations: section.translations,
    });
    const errors = form.errors as Errors;
    const change = (path: string, value: unknown) =>
        form.setData((data: Record<string, any>) => setIn(data, path, value));

    // the eye button in the list also changes visibility
    useEffect(() => {
        form.setData((data: Record<string, any>) => ({
            ...data,
            is_active: section.is_active,
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [section.is_active]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(`/admin/pages/${pageId}/sections/${section.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <form onSubmit={submit} noValidate>
            <Panel
                title={t(`sections.${section.type}`)}
                description={t(`sections_help.${section.type}`)}
                actions={<SaveButton busy={form.processing} />}
            >
                <div className="grid gap-6">
                    {definition.content.length > 0 && (
                        <div className="grid gap-4">
                            <div>
                                <LocaleTabs
                                    value={locale}
                                    onChange={setLocale}
                                    errors={errors}
                                />
                            </div>
                            <TranslatedFields
                                fields={definition.content}
                                locale={locale}
                                data={form.data}
                                errors={errors}
                                onChange={change}
                            />
                        </div>
                    )}
                    {definition.settings.length > 0 && (
                        <div className="grid gap-4 border-t border-border pt-5">
                            <h3 className="text-sm font-extrabold">
                                {t('pages.shared_settings')}
                            </h3>
                            {definition.settings.map((field) => (
                                <FieldInput
                                    key={field.name}
                                    field={field}
                                    value={form.data[field.name]}
                                    path={field.name}
                                    errors={errors}
                                    onChange={(v) => change(field.name, v)}
                                />
                            ))}
                        </div>
                    )}
                    {definition.content.length === 0 &&
                        definition.settings.length === 0 && (
                            <Empty text={t('pages.automatic')} />
                        )}
                    <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
                        <FieldInput
                            field={{ name: 'is_active', type: 'toggle' }}
                            value={form.data.is_active}
                            path="is_active"
                            errors={errors}
                            onChange={(v) => change('is_active', v)}
                        />
                        <SaveButton busy={form.processing} />
                    </div>
                </div>
            </Panel>
        </form>
    );
}

function PageSettings({
    page,
    locale,
    setLocale,
}: {
    page: Props['page'];
    locale: string;
    setLocale: (l: string) => void;
}) {
    const t = useT();
    const form = useForm<Record<string, any>>({
        slug: page.slug,
        status: page.status,
        translations: page.translations,
        seo: page.seo,
    });
    const errors = form.errors as Errors;
    const change = (path: string, value: unknown) =>
        form.setData((data: Record<string, any>) => setIn(data, path, value));
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(`/admin/pages/${page.id}`, { preserveScroll: true });
    };
    const tabs = (
        <LocaleTabs value={locale} onChange={setLocale} errors={errors} />
    );

    return (
        <form onSubmit={submit} noValidate className="grid gap-6">
            <Panel title={t('pages.settings')} actions={tabs}>
                <div className="grid gap-4">
                    <TranslatedFields
                        fields={[
                            { name: 'title', type: 'text', required: true },
                        ]}
                        locale={locale}
                        data={form.data}
                        errors={errors}
                        onChange={change}
                    />
                    {!page.isSystem && (
                        <FieldInput
                            field={{
                                name: 'slug',
                                type: 'slug',
                                required: true,
                            }}
                            value={form.data.slug}
                            path="slug"
                            errors={errors}
                            onChange={(v) => change('slug', v)}
                        />
                    )}
                    {page.slug !== 'home' && (
                        <FieldInput
                            field={{
                                name: 'status',
                                type: 'select',
                                required: true,
                                options: ['published', 'draft'].map((v) => ({
                                    value: v,
                                    label: t(`options.${v}`),
                                })),
                            }}
                            value={form.data.status}
                            path="status"
                            errors={errors}
                            onChange={(v) => change('status', v)}
                        />
                    )}
                </div>
            </Panel>
            <Panel
                title={t('seo.title')}
                description={t('seo.help')}
                actions={tabs}
            >
                <SeoFields
                    locale={locale}
                    data={form.data}
                    errors={errors}
                    onChange={change}
                />
                <div className="mt-5">
                    <SaveButton busy={form.processing} />
                </div>
            </Panel>
        </form>
    );
}

function Editor({ page, sections, types }: Props) {
    const t = useT();
    const [selected, setSelected] = useState<number | 'page'>(
        sections[0]?.id ?? 'page',
    );
    const dashboardLocale = useLocale();
    const [locale, setLocale] = useState(dashboardLocale);
    const [adding, setAdding] = useState('');
    const [dragged, setDragged] = useState<number | null>(null);
    const base = `/admin/pages/${page.id}/sections`;
    const current = sections.find((s) => s.id === selected);

    // open a section as soon as it has been added
    useEffect(
        () =>
            router.on('flash', (event) => {
                const id = (event as CustomEvent).detail?.flash?.sectionId;
                if (id) setSelected(id as number);
            }),
        [],
    );

    const reorder = (from: number, to: number) => {
        const ids = sections.map((s) => s.id);
        ids.splice(to, 0, ...ids.splice(from, 1));
        router.put(
            `${base}/order`,
            { ids },
            { preserveScroll: true, preserveState: true },
        );
    };
    const quiet = { preserveScroll: true, preserveState: true };

    return (
        <>
            <PageHeader
                title={
                    page.translations[dashboardLocale]?.title ||
                    page.translations.en?.title ||
                    page.slug
                }
                description={t('pages.editor_help')}
                actions={
                    <>
                        <Button asChild variant="outline" className={PILL}>
                            <Link href="/admin/pages">{t('actions.back')}</Link>
                        </Button>
                        <Button asChild variant="outline" className={PILL}>
                            <a href={page.path} target="_blank" rel="noopener">
                                <ExternalLink />
                                {t('app.view_site')}
                            </a>
                        </Button>
                    </>
                }
            />
            <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
                <Panel className="lg:sticky lg:top-24">
                    <button
                        type="button"
                        onClick={() => setSelected('page')}
                        aria-current={selected === 'page' ? 'true' : undefined}
                        className="mb-3 flex w-full items-center gap-2 rounded-full border-2 border-border px-4 py-2 text-sm font-bold hover:border-orange aria-[current]:border-orange aria-[current]:bg-orange aria-[current]:text-black"
                    >
                        <Settings2 className="size-4" />
                        {t('pages.settings_seo')}
                    </button>
                    <ol className="grid gap-1.5">
                        {sections.map((section, i) => (
                            <li
                                key={section.id}
                                draggable
                                onDragStart={() => setDragged(i)}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={() => {
                                    if (dragged !== null && dragged !== i) {
                                        reorder(dragged, i);
                                    }
                                    setDragged(null);
                                }}
                                className={cn(
                                    'flex items-center gap-1 rounded-[10px] border-2 py-1 ps-1.5 pe-1',
                                    selected === section.id
                                        ? 'border-orange bg-accent'
                                        : 'border-border',
                                    !section.is_active && 'opacity-55',
                                )}
                            >
                                <GripVertical
                                    className="size-4 shrink-0 cursor-grab text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <button
                                    type="button"
                                    onClick={() => setSelected(section.id)}
                                    aria-current={
                                        selected === section.id
                                            ? 'true'
                                            : undefined
                                    }
                                    className="min-w-0 flex-1 truncate py-1 text-start text-sm font-bold"
                                >
                                    {t(`sections.${section.type}`)}
                                </button>
                                <button
                                    type="button"
                                    className="grid size-7 place-items-center rounded-full hover:bg-muted disabled:opacity-30"
                                    disabled={i === 0}
                                    aria-label={t('actions.move_up')}
                                    onClick={() => reorder(i, i - 1)}
                                >
                                    <ArrowUp className="size-3.5" />
                                </button>
                                <button
                                    type="button"
                                    className="grid size-7 place-items-center rounded-full hover:bg-muted disabled:opacity-30"
                                    disabled={i === sections.length - 1}
                                    aria-label={t('actions.move_down')}
                                    onClick={() => reorder(i, i + 1)}
                                >
                                    <ArrowDown className="size-3.5" />
                                </button>
                                <button
                                    type="button"
                                    className="grid size-7 place-items-center rounded-full hover:bg-muted"
                                    aria-pressed={!section.is_active}
                                    aria-label={t(
                                        section.is_active
                                            ? 'actions.hide'
                                            : 'actions.show',
                                    )}
                                    onClick={() =>
                                        router.patch(
                                            `${base}/${section.id}/toggle`,
                                            {},
                                            quiet,
                                        )
                                    }
                                >
                                    {section.is_active ? (
                                        <Eye className="size-3.5" />
                                    ) : (
                                        <EyeOff className="size-3.5" />
                                    )}
                                </button>
                                <ConfirmDelete
                                    name={t(`sections.${section.type}`)}
                                    onConfirm={() => {
                                        if (selected === section.id) {
                                            setSelected('page');
                                        }
                                        router.delete(
                                            `${base}/${section.id}`,
                                            quiet,
                                        );
                                    }}
                                    trigger={
                                        <button
                                            type="button"
                                            className="grid size-7 place-items-center rounded-full text-destructive hover:bg-muted"
                                            aria-label={t('actions.delete')}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </button>
                                    }
                                />
                            </li>
                        ))}
                    </ol>
                    <div className="mt-4 grid gap-2 border-t border-border pt-4">
                        <select
                            className={CONTROL}
                            value={adding}
                            aria-label={t('pages.add_section')}
                            onChange={(e) => setAdding(e.target.value)}
                        >
                            <option value="">{t('pages.add_section')}…</option>
                            {Object.keys(types).map((type) => (
                                <option key={type} value={type}>
                                    {t(`sections.${type}`)}
                                </option>
                            ))}
                        </select>
                        <Button
                            type="button"
                            variant="outline"
                            className={PILL}
                            disabled={!adding}
                            onClick={() => {
                                router.post(base, { type: adding }, quiet);
                                setAdding('');
                            }}
                        >
                            <Plus />
                            {t('pages.add_section')}
                        </Button>
                    </div>
                </Panel>

                <div className="min-w-0">
                    {current ? (
                        <SectionForm
                            key={current.id}
                            pageId={page.id}
                            section={current}
                            definition={types[current.type]}
                            locale={locale}
                            setLocale={setLocale}
                        />
                    ) : (
                        <PageSettings
                            page={page}
                            locale={locale}
                            setLocale={setLocale}
                        />
                    )}
                </div>
            </div>
        </>
    );
}

/** The page editor: arrange the sections on one side, edit the chosen one on the other. */
export default function EditPage(props: Props) {
    return (
        <MediaPreviews initial={props.media}>
            <Editor key={props.page.id} {...props} />
        </MediaPreviews>
    );
}
