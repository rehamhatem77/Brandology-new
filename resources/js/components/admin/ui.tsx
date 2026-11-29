import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useDir, useT } from '@/lib/admin/i18n';
import { cn } from '@/lib/utils';

/** Pill buttons and inputs shared by every dashboard screen. */
export const PILL = 'rounded-full font-bold';
export const CONTROL =
    'h-10 w-full rounded-[10px] border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60';

export function PageHeader({
    title,
    description,
    actions,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
}) {
    const t = useT();

    return (
        <div className="flex flex-wrap items-end justify-between gap-4">
            <Head title={`${title} · ${t('app.name')}`} />
            <div className="min-w-0">
                <h1 className="font-display text-2xl font-black md:text-3xl rtl:font-arabic">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1 max-w-[70ch] text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}

export function Panel({
    title,
    description,
    actions,
    children,
    className,
}: {
    title?: ReactNode;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={cn(
                'rounded-[28px_10px_28px_10px] border border-border bg-card p-5 shadow-xs md:p-6',
                className,
            )}
        >
            {(title || actions) && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        {title && (
                            <h2 className="font-display text-base font-extrabold rtl:font-arabic">
                                {title}
                            </h2>
                        )}
                        {description && (
                            <p className="text-sm text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {actions}
                </div>
            )}
            {children}
        </section>
    );
}

const TONES: Record<string, string> = {
    new: 'bg-orange text-black',
    published: 'bg-green text-white',
    active: 'bg-green text-white',
    won: 'bg-green text-white',
    replied: 'bg-green text-white',
    draft: 'bg-yellow text-black',
    in_progress: 'bg-yellow text-black',
    quoted: 'bg-blue text-white',
    header: 'bg-black text-white dark:bg-white dark:text-black',
    footer: 'bg-muted text-foreground',
};

export function StatusBadge({ value }: { value: string }) {
    const t = useT();

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap',
                TONES[value] ?? 'bg-muted text-muted-foreground',
            )}
        >
            {t(`options.${value}`)}
        </span>
    );
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export function Pagination({
    page,
}: {
    page: Omit<Paginated<unknown>, 'data'>;
}) {
    const t = useT();
    const dir = useDir();
    const [Prev, Next] =
        dir === 'rtl'
            ? [ChevronRight, ChevronLeft]
            : [ChevronLeft, ChevronRight];
    if (!page.total) return null;

    const button = (href: string | null, label: string, Icon: typeof Prev) =>
        href ? (
            <Button
                asChild
                variant="outline"
                size="icon"
                className="size-9 rounded-full"
            >
                <Link href={href} preserveScroll aria-label={label}>
                    <Icon />
                </Link>
            </Button>
        ) : (
            <Button
                variant="outline"
                size="icon"
                className="size-9 rounded-full"
                disabled
                aria-label={label}
            >
                <Icon />
            </Button>
        );

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-muted-foreground">
            <span>
                {t('table.showing', {
                    from: page.from ?? 0,
                    to: page.to ?? 0,
                    total: page.total,
                })}
            </span>
            <div className="flex items-center gap-2">
                {button(page.prev_page_url, t('table.previous'), Prev)}
                <span className="tabular-nums">
                    {page.current_page} / {page.last_page}
                </span>
                {button(page.next_page_url, t('table.next'), Next)}
            </div>
        </div>
    );
}

/** Searches as you type: reloads the list with ?search=… */
export function SearchBox({
    value,
    query = {},
}: {
    value: string;
    query?: Record<string, string>;
}) {
    const t = useT();
    const [text, setText] = useState(value);
    const sent = useRef(value);
    const extra = JSON.stringify(query);

    useEffect(() => {
        if (text === sent.current) return;
        const timer = setTimeout(() => {
            sent.current = text;
            router.get(
                window.location.pathname,
                { ...JSON.parse(extra), ...(text ? { search: text } : {}) },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [text, extra]);

    return (
        <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t('table.search')}
                aria-label={t('table.search')}
                className="h-10 rounded-full bg-card ps-9"
            />
        </div>
    );
}

/** Asks before anything is removed for good. */
export function ConfirmDelete({
    onConfirm,
    trigger,
    name,
}: {
    onConfirm: () => void;
    trigger: ReactNode;
    name?: string;
}) {
    const t = useT();
    const dir = useDir();

    return (
        <Dialog>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent dir={dir}>
                <DialogTitle>{t('confirm.delete_title')}</DialogTitle>
                <DialogDescription>
                    {name ? `“${name}” — ` : ''}
                    {t('confirm.delete_text')}
                </DialogDescription>
                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="outline" className={PILL}>
                            {t('actions.cancel')}
                        </Button>
                    </DialogClose>
                    <DialogClose asChild>
                        <Button
                            variant="destructive"
                            className={PILL}
                            onClick={onConfirm}
                            data-test="confirm-delete"
                        >
                            {t('actions.delete')}
                        </Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function Empty({ text }: { text: string }) {
    return (
        <div className="grid place-items-center rounded-[16px] border-2 border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
            {text}
        </div>
    );
}

/** English / Arabic switch for forms. A dot marks a language that has errors. */
export function LocaleTabs({
    value,
    onChange,
    errors = {},
}: {
    value: string;
    onChange: (locale: string) => void;
    errors?: Record<string, string>;
}) {
    const t = useT();

    return (
        <div
            role="tablist"
            aria-label={t('fields.language')}
            className="inline-flex gap-1 rounded-full bg-muted p-1"
        >
            {['en', 'ar'].map((code) => {
                const bad = Object.keys(errors).some((k) =>
                    k.includes(`.${code}.`),
                );
                return (
                    <button
                        key={code}
                        type="button"
                        role="tab"
                        aria-selected={value === code}
                        onClick={() => onChange(code)}
                        className={cn(
                            'flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold transition-colors',
                            value === code
                                ? 'bg-black text-white dark:bg-orange dark:text-black'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {t(`languages.${code}`)}
                        {bad && (
                            <span className="size-2 rounded-full bg-destructive" />
                        )}
                    </button>
                );
            })}
        </div>
    );
}
