import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useId } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { useT } from '@/lib/admin/i18n';
import { cn } from '@/lib/utils';
import { MediaInput } from './media';
import { CONTROL, PILL } from './ui';

/** Mirror of App\Support\Field. */
export interface FieldDef {
    name: string;
    type: string;
    label?: string;
    help?: string | null;
    required?: boolean;
    translatable?: boolean;
    wide?: boolean;
    default?: unknown;
    options?: Array<{ value: string | number; label: string }>;
    fields?: FieldDef[];
}

export type Errors = Record<string, string>;

/** A copy of `source` with the value at "a.b.c" replaced. */
export function setIn<T>(source: T, path: string, value: unknown): T {
    const [head, ...rest] = path.split('.');
    const base: any = Array.isArray(source)
        ? [...source]
        : { ...(source as object) };
    base[head] = rest.length
        ? setIn(base[head] ?? {}, rest.join('.'), value)
        : value;
    return base;
}

const move = <T,>(list: T[], from: number, to: number) => {
    const next = [...list];
    next.splice(to, 0, ...next.splice(from, 1));
    return next;
};

function RowTools({
    index,
    count,
    onMove,
    onRemove,
}: {
    index: number;
    count: number;
    onMove: (to: number) => void;
    onRemove: () => void;
}) {
    const t = useT();
    const button = 'size-8 rounded-full';

    return (
        <div className="flex gap-1">
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className={button}
                disabled={index === 0}
                aria-label={t('actions.move_up')}
                onClick={() => onMove(index - 1)}
            >
                <ArrowUp />
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className={button}
                disabled={index === count - 1}
                aria-label={t('actions.move_down')}
                onClick={() => onMove(index + 1)}
            >
                <ArrowDown />
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn(button, 'text-destructive')}
                aria-label={t('actions.remove')}
                onClick={onRemove}
            >
                <Trash2 />
            </Button>
        </div>
    );
}

/** Long text made of paragraphs, sub-headings and bullet lists. */
function Blocks({
    value,
    onChange,
    dir,
}: {
    value: Array<[string, string | string[]]>;
    onChange: (v: unknown) => void;
    dir?: string;
}) {
    const t = useT();
    const blocks = value ?? [];
    const set = (i: number, block: [string, string | string[]]) =>
        onChange(blocks.map((b, n) => (n === i ? block : b)));

    return (
        <div className="grid gap-3">
            {blocks.map(([kind, content], i) => {
                const text = Array.isArray(content)
                    ? content.join('\n')
                    : (content ?? '');
                const as = (
                    k: string,
                    v: string,
                ): [string, string | string[]] => [
                    k,
                    k === 'ul' ? v.split('\n') : v,
                ];
                return (
                    <div
                        key={i}
                        className="grid gap-2 rounded-[10px] border border-border bg-muted/40 p-3"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <select
                                className={cn(CONTROL, 'h-8 w-auto')}
                                value={kind}
                                aria-label={t('fields.block_type')}
                                onChange={(e) =>
                                    set(i, as(e.target.value, text))
                                }
                            >
                                {['p', 'h', 'ul'].map((k) => (
                                    <option key={k} value={k}>
                                        {t(`blocks.${k}`)}
                                    </option>
                                ))}
                            </select>
                            <RowTools
                                index={i}
                                count={blocks.length}
                                onMove={(to) => onChange(move(blocks, i, to))}
                                onRemove={() =>
                                    onChange(blocks.filter((_, n) => n !== i))
                                }
                            />
                        </div>
                        <textarea
                            dir={dir}
                            rows={kind === 'h' ? 1 : 4}
                            className={cn(CONTROL, 'h-auto py-2')}
                            aria-label={t(`blocks.${kind}`)}
                            value={text}
                            onChange={(e) => set(i, as(kind, e.target.value))}
                        />
                        {kind === 'ul' && (
                            <p className="text-xs text-muted-foreground">
                                {t('help.list')}
                            </p>
                        )}
                    </div>
                );
            })}
            <Button
                type="button"
                variant="outline"
                className={cn(PILL, 'justify-self-start')}
                onClick={() => onChange([...blocks, ['p', '']])}
            >
                <Plus />
                {t('actions.add_block')}
            </Button>
        </div>
    );
}

interface InputProps {
    field: FieldDef;
    value: any;
    onChange: (value: unknown) => void;
    /** the data path, used to show the server's error beside the input */
    path: string;
    errors: Errors;
    dir?: 'ltr' | 'rtl';
}

/** One form field: label, the input for its type, help text and error. */
export function FieldInput({
    field,
    value,
    onChange,
    path,
    errors,
    dir,
}: InputProps) {
    const t = useT();
    const id = useId();
    const label = t(`fields.${field.label ?? field.name}`);
    const error =
        errors[path] ??
        Object.entries(errors).find(([k]) => k.startsWith(`${path}.`))?.[1];
    // addresses, codes and numbers always read left to right
    const ltr = [
        'slug',
        'email',
        'link',
        'password',
        'number',
        'date',
        'color',
    ];
    const direction = ltr.includes(field.type) ? 'ltr' : dir;
    const common = {
        id,
        dir: direction,
        'aria-invalid': !!error,
        className: CONTROL,
    };
    let control;

    switch (field.type) {
        case 'textarea':
            control = (
                <textarea
                    {...common}
                    rows={3}
                    className={cn(CONTROL, 'h-auto py-2')}
                    value={value ?? ''}
                    onChange={(e) => onChange(e.target.value)}
                />
            );
            break;
        case 'list':
            control = (
                <textarea
                    {...common}
                    rows={Math.max(3, (value?.length ?? 0) + 1)}
                    className={cn(CONTROL, 'h-auto py-2')}
                    value={(value ?? []).join('\n')}
                    onChange={(e) => onChange(e.target.value.split('\n'))}
                />
            );
            break;
        case 'toggle':
            control = (
                <button
                    id={id}
                    type="button"
                    role="switch"
                    aria-checked={!!value}
                    onClick={() => onChange(!value)}
                    className={cn(
                        'flex h-7 w-12 items-center rounded-full p-1 transition-colors',
                        value ? 'justify-end bg-orange' : 'bg-input',
                    )}
                >
                    <span className="size-5 rounded-full bg-white shadow" />
                </button>
            );
            break;
        case 'select':
            control = (
                <select
                    {...common}
                    value={value ?? ''}
                    onChange={(e) => {
                        const chosen = field.options?.find(
                            (o) => String(o.value) === e.target.value,
                        );
                        onChange(chosen ? chosen.value : null);
                    }}
                >
                    {(!field.required || value === null || value === '') && (
                        <option value="">—</option>
                    )}
                    {field.options?.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
            );
            break;
        case 'multiselect': {
            const chosen: Array<string | number> = value ?? [];
            control = (
                <div id={id} role="group" className="flex flex-wrap gap-2">
                    {field.options?.map((o) => {
                        const on = chosen.includes(o.value);
                        return (
                            <button
                                key={o.value}
                                type="button"
                                aria-pressed={on}
                                onClick={() =>
                                    onChange(
                                        on
                                            ? chosen.filter(
                                                  (v) => v !== o.value,
                                              )
                                            : [...chosen, o.value],
                                    )
                                }
                                className={cn(
                                    'rounded-full border-2 px-3.5 py-1.5 text-sm font-medium transition-colors',
                                    on
                                        ? 'border-orange bg-orange text-black'
                                        : 'border-border hover:border-orange',
                                )}
                            >
                                {o.label}
                            </button>
                        );
                    })}
                </div>
            );
            break;
        }
        case 'media':
        case 'gallery':
            control = (
                <MediaInput
                    value={value}
                    onChange={onChange}
                    multiple={field.type === 'gallery'}
                />
            );
            break;
        case 'blocks':
            control = <Blocks value={value} onChange={onChange} dir={dir} />;
            break;
        case 'repeater': {
            const rows: Array<Record<string, unknown>> = value ?? [];
            control = (
                <div className="grid gap-3">
                    {rows.map((row, i) => (
                        <div
                            key={i}
                            className="grid gap-3 rounded-[10px] border border-border bg-muted/40 p-3"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-muted-foreground">
                                    {i + 1}
                                </span>
                                <RowTools
                                    index={i}
                                    count={rows.length}
                                    onMove={(to) => onChange(move(rows, i, to))}
                                    onRemove={() =>
                                        onChange(rows.filter((_, n) => n !== i))
                                    }
                                />
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                {field.fields?.map((sub) => (
                                    <div
                                        key={sub.name}
                                        className={
                                            sub.type === 'textarea' &&
                                            !/_(en|ar)$/.test(sub.name)
                                                ? 'md:col-span-2'
                                                : ''
                                        }
                                    >
                                        <FieldInput
                                            field={sub}
                                            value={row[sub.name]}
                                            path={`${path}.${i}.${sub.name}`}
                                            errors={errors}
                                            dir={
                                                sub.name.endsWith('_ar')
                                                    ? 'rtl'
                                                    : sub.name.endsWith('_en')
                                                      ? 'ltr'
                                                      : dir
                                            }
                                            onChange={(v) =>
                                                onChange(
                                                    rows.map((r, n) =>
                                                        n === i
                                                            ? {
                                                                  ...r,
                                                                  [sub.name]: v,
                                                              }
                                                            : r,
                                                    ),
                                                )
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                    <Button
                        type="button"
                        variant="outline"
                        className={cn(PILL, 'justify-self-start')}
                        onClick={() => onChange([...rows, {}])}
                    >
                        <Plus />
                        {t('actions.add_item')}
                    </Button>
                </div>
            );
            break;
        }
        case 'password':
            control = (
                <PasswordInput
                    id={id}
                    dir="ltr"
                    autoComplete="new-password"
                    className="h-10 rounded-[10px] bg-card"
                    value={value ?? ''}
                    onChange={(e) => onChange(e.target.value)}
                />
            );
            break;
        case 'color':
            control = (
                <div className="flex gap-2" dir="ltr">
                    <input
                        type="color"
                        aria-label={label}
                        className="h-10 w-14 shrink-0 cursor-pointer rounded-[10px] border border-input bg-card p-1"
                        value={value || '#000000'}
                        onChange={(e) => onChange(e.target.value)}
                    />
                    <input
                        {...common}
                        value={value ?? ''}
                        onChange={(e) => onChange(e.target.value)}
                    />
                </div>
            );
            break;
        default:
            control = (
                <input
                    {...common}
                    type={
                        field.type === 'number' || field.type === 'date'
                            ? field.type
                            : field.type === 'email'
                              ? 'email'
                              : 'text'
                    }
                    value={value ?? ''}
                    onChange={(e) =>
                        onChange(
                            field.type === 'number' && e.target.value !== ''
                                ? Number(e.target.value)
                                : e.target.value,
                        )
                    }
                />
            );
    }

    return (
        <div className="grid content-start gap-1.5">
            <label htmlFor={id} className="text-sm font-bold">
                {label}
                {field.required && (
                    <span className="ms-1 text-orange" aria-hidden="true">
                        *
                    </span>
                )}
                {field.type === 'list' && (
                    <span className="ms-2 text-xs font-normal text-muted-foreground">
                        {t('help.list')}
                    </span>
                )}
            </label>
            {control}
            {field.help && (
                <p className="text-xs text-muted-foreground">
                    {t(`help.${field.help}`)}
                </p>
            )}
            <InputError message={error} />
        </div>
    );
}

/** The wording fields of one language, read right to left for Arabic. */
export function TranslatedFields({
    fields,
    locale,
    data,
    errors,
    onChange,
}: {
    fields: FieldDef[];
    locale: string;
    data: Record<string, any>;
    errors: Errors;
    onChange: (path: string, value: unknown) => void;
}) {
    return (
        <div className="grid gap-4">
            {fields.map((field) => {
                const path = `translations.${locale}.${field.name}`;
                return (
                    <FieldInput
                        key={path}
                        // only the default language has to be filled in
                        field={{
                            ...field,
                            required: field.required && locale === 'en',
                        }}
                        value={data.translations?.[locale]?.[field.name]}
                        path={path}
                        errors={errors}
                        dir={locale === 'ar' ? 'rtl' : 'ltr'}
                        onChange={(v) => onChange(path, v)}
                    />
                );
            })}
        </div>
    );
}

const SEO_FIELDS: FieldDef[] = [
    { name: 'meta_title', type: 'text' },
    { name: 'meta_description', type: 'textarea' },
    { name: 'meta_keywords', type: 'text', help: 'keywords' },
    { name: 'og_title', type: 'text', help: 'og' },
    { name: 'og_description', type: 'textarea' },
    { name: 'og_image_id', type: 'media' },
    { name: 'canonical_url', type: 'link', help: 'canonical' },
    { name: 'no_index', type: 'toggle', help: 'no_index' },
];

/** Search-engine and sharing fields of one language, with a result preview. */
export function SeoFields({
    locale,
    data,
    errors,
    onChange,
}: {
    locale: string;
    data: Record<string, any>;
    errors: Errors;
    onChange: (path: string, value: unknown) => void;
}) {
    const t = useT();
    const seo = data.seo?.[locale] ?? {};
    const dir = locale === 'ar' ? 'rtl' : 'ltr';

    return (
        <div className="grid gap-4">
            <div
                dir={dir}
                className="rounded-[10px] border border-border bg-muted/40 p-4"
            >
                <p className="text-xs text-muted-foreground">
                    {t('seo.preview')}
                </p>
                <p className="mt-1 truncate text-lg text-blue dark:text-orange">
                    {seo.meta_title ||
                        data.translations?.[locale]?.title ||
                        data.translations?.[locale]?.name ||
                        t('seo.default_title')}
                </p>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                    {seo.meta_description || t('seo.default_description')}
                </p>
            </div>
            {SEO_FIELDS.map((field) => {
                const path = `seo.${locale}.${field.name}`;
                return (
                    <div key={path}>
                        <FieldInput
                            field={field}
                            value={seo[field.name]}
                            path={path}
                            errors={errors}
                            dir={dir}
                            onChange={(v) => onChange(path, v)}
                        />
                        {(field.name === 'meta_title' ||
                            field.name === 'meta_description') && (
                            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                                {String(seo[field.name] ?? '').length} /{' '}
                                {field.name === 'meta_title' ? 60 : 160}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
