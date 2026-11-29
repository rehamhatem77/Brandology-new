import { Link, router, useForm } from '@inertiajs/react';
import { Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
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
    LocaleTabs,
    PageHeader,
    Panel,
    PILL,
} from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useLocale, useT } from '@/lib/admin/i18n';

interface Props {
    resource: { name: string; seo: boolean; query: Record<string, string> };
    recordId: number | null;
    fields: FieldDef[];
    values: Record<string, any>;
    media: Record<number, string>;
}

function ResourceForm({ resource, recordId, fields, values }: Props) {
    const t = useT();
    const dashboardLocale = useLocale();
    const [locale, setLocale] = useState(dashboardLocale);
    const form = useForm<Record<string, any>>(values);
    const errors = form.errors as Errors;
    const query = new URLSearchParams(resource.query).toString();
    const suffix = query ? `?${query}` : '';
    const base = `/admin/${resource.name}`;
    const name = t(`resources.${resource.name}.one`);

    const translated = fields.filter((f) => f.translatable);
    const own = fields.filter((f) => !f.translatable);
    // big inputs sit in the wide column; small settings sit beside it
    const wide = translated.length
        ? own.filter((f) => f.wide || f.type === 'repeater')
        : own;
    const side = own.filter((f) => !wide.includes(f));

    const change = (path: string, value: unknown) =>
        form.setData((data: Record<string, any>) => setIn(data, path, value));

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = {
            preserveScroll: true,
            onError: (bad: Errors) => {
                // show the language that needs attention
                const first = Object.keys(bad)[0]?.match(/\.(en|ar)\./);
                if (first) setLocale(first[1]);
            },
        };
        if (recordId === null) form.post(`${base}${suffix}`, options);
        else form.put(`${base}/${recordId}${suffix}`, options);
    };

    const input = (field: FieldDef) => (
        <FieldInput
            key={field.name}
            field={field}
            value={form.data[field.name]}
            path={field.name}
            errors={errors}
            onChange={(v) => change(field.name, v)}
        />
    );
    const tabs = (
        <LocaleTabs value={locale} onChange={setLocale} errors={errors} />
    );

    return (
        <form onSubmit={submit} noValidate className="grid gap-6">
            <PageHeader
                title={t(recordId === null ? 'form.new' : 'form.edit', {
                    name,
                })}
                actions={
                    <>
                        <Button asChild variant="outline" className={PILL}>
                            <Link href={`${base}${suffix}`}>
                                {t('actions.back')}
                            </Link>
                        </Button>
                        {recordId !== null && (
                            <ConfirmDelete
                                onConfirm={() =>
                                    router.delete(
                                        `${base}/${recordId}${suffix}`,
                                    )
                                }
                                trigger={
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className={`${PILL} text-destructive`}
                                    >
                                        <Trash2 />
                                        {t('actions.delete')}
                                    </Button>
                                }
                            />
                        )}
                        <Button
                            type="submit"
                            className={PILL}
                            disabled={form.processing}
                            data-test="save-button"
                        >
                            {form.processing ? <Spinner /> : <Save />}
                            {t('actions.save')}
                        </Button>
                    </>
                }
            />
            {Object.keys(errors).length > 0 && (
                <div
                    role="alert"
                    className="rounded-[10px] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                    {t('form.errors')}
                </div>
            )}
            <div
                className={`grid items-start gap-6 ${side.length && (translated.length || wide.length) ? 'xl:grid-cols-[1fr_380px]' : 'max-w-3xl'}`}
            >
                <div className="grid min-w-0 gap-6">
                    {translated.length > 0 && (
                        <Panel title={t('form.content')} actions={tabs}>
                            <TranslatedFields
                                fields={translated}
                                locale={locale}
                                data={form.data}
                                errors={errors}
                                onChange={change}
                            />
                        </Panel>
                    )}
                    {wide.length > 0 && (
                        <Panel
                            title={
                                translated.length
                                    ? undefined
                                    : t('form.details')
                            }
                        >
                            <div className="grid gap-4">{wide.map(input)}</div>
                        </Panel>
                    )}
                    {resource.seo && (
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
                        </Panel>
                    )}
                </div>
                {side.length > 0 && (
                    <Panel title={t('form.settings')}>
                        <div className="grid gap-4">{side.map(input)}</div>
                    </Panel>
                )}
            </div>
        </form>
    );
}

/** Create and edit screen shared by every resource. */
export default function Form(props: Props) {
    return (
        <MediaPreviews initial={props.media}>
            {/* a new record or another one starts a fresh form */}
            <ResourceForm
                key={`${props.resource.name}-${props.recordId ?? 'new'}`}
                {...props}
            />
        </MediaPreviews>
    );
}
