import { Link, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { FieldInput, setIn, TranslatedFields } from '@/components/admin/fields';
import type { Errors, FieldDef } from '@/components/admin/fields';
import { MediaPreviews } from '@/components/admin/media';
import { LocaleTabs, PageHeader, Panel, PILL } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useLocale, useT } from '@/lib/admin/i18n';
import { cn } from '@/lib/utils';

interface Props {
    group: string;
    groups: string[];
    fields: FieldDef[];
    values: Record<string, any>;
    media: Record<number, string>;
}

function SettingsForm({ group, fields, values }: Props) {
    const t = useT();
    const dashboardLocale = useLocale();
    const [locale, setLocale] = useState(dashboardLocale);
    const form = useForm<Record<string, any>>(values);
    const errors = form.errors as Errors;
    const translated = fields.filter((f) => f.translatable);
    const own = fields.filter((f) => !f.translatable);
    const change = (path: string, value: unknown) =>
        form.setData((data: Record<string, any>) => setIn(data, path, value));
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(`/admin/settings/${group}`, { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} noValidate className="grid max-w-4xl gap-6">
            {translated.length > 0 && (
                <Panel
                    title={t('form.content')}
                    actions={
                        <LocaleTabs
                            value={locale}
                            onChange={setLocale}
                            errors={errors}
                        />
                    }
                >
                    <TranslatedFields
                        fields={translated}
                        locale={locale}
                        data={form.data}
                        errors={errors}
                        onChange={change}
                    />
                </Panel>
            )}
            {own.length > 0 && (
                <Panel title={t('form.settings')}>
                    <div
                        className={cn(
                            'grid gap-4',
                            group === 'appearance' &&
                                'sm:grid-cols-2 lg:grid-cols-3',
                        )}
                    >
                        {own.map((field) => (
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
                </Panel>
            )}
            <Button
                type="submit"
                className={cn(PILL, 'justify-self-start')}
                disabled={form.processing}
                data-test="save-button"
            >
                {form.processing ? <Spinner /> : <Save />}
                {t('actions.save')}
            </Button>
        </form>
    );
}

export default function Settings(props: Props) {
    const t = useT();

    return (
        <MediaPreviews initial={props.media}>
            <PageHeader
                title={t(`settings.${props.group}.title`)}
                description={t(`settings.${props.group}.help`)}
            />
            <nav
                aria-label={t('nav.settings')}
                className="flex flex-wrap gap-2"
            >
                {props.groups.map((g) => (
                    <Link
                        key={g}
                        href={`/admin/settings/${g}`}
                        aria-current={g === props.group ? 'page' : undefined}
                        className="rounded-full border-2 border-border bg-card px-4 py-1.5 text-sm font-bold hover:border-orange aria-[current=page]:border-orange aria-[current=page]:bg-orange aria-[current=page]:text-black"
                    >
                        {t(`settings.${g}.title`)}
                    </Link>
                ))}
            </nav>
            <SettingsForm key={props.group} {...props} />
        </MediaPreviews>
    );
}
