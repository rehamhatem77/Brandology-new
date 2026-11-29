import { Check, ImagePlus, Link2, Upload, X } from 'lucide-react';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { sized } from '@/Data/images';
import { useDir, useT } from '@/lib/admin/i18n';
import { cn } from '@/lib/utils';
import { PILL } from './ui';

export interface MediaItem {
    id: number;
    url: string;
    name: string;
}

/** id -> address, for the pictures already chosen in a form. */
type Previews = Record<number, string>;

const PreviewContext = createContext<{
    previews: Previews;
    remember: (items: MediaItem[]) => void;
}>({ previews: {}, remember: () => {} });

export function MediaPreviews({
    initial,
    children,
}: {
    initial: Previews;
    children: ReactNode;
}) {
    const [added, setAdded] = useState<Previews>({});
    const remember = useCallback(
        (items: MediaItem[]) =>
            setAdded((all) => ({
                ...all,
                ...Object.fromEntries(items.map((m) => [m.id, m.url])),
            })),
        [],
    );

    return (
        <PreviewContext.Provider
            value={{ previews: { ...initial, ...added }, remember }}
        >
            {children}
        </PreviewContext.Provider>
    );
}

const xsrf = () =>
    decodeURIComponent(
        document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1] ?? '',
    );

async function request(url: string, init: RequestInit = {}) {
    const response = await fetch(url, {
        credentials: 'same-origin',
        ...init,
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': xsrf(),
        },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(
            (Object.values(body.errors ?? {}).flat()[0] as string) ??
                body.message ??
                response.statusText,
        );
    }
    return body;
}

/** Library window: search, upload, add by address and choose one or several pictures. */
function MediaDialog({
    open,
    multiple,
    onClose,
    onChoose,
}: {
    open: boolean;
    multiple: boolean;
    onClose: () => void;
    onChoose: (items: MediaItem[]) => void;
}) {
    const t = useT();
    const dir = useDir();
    const [items, setItems] = useState<MediaItem[]>([]);
    const [picked, setPicked] = useState<MediaItem[]>([]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [more, setMore] = useState(false);
    const [url, setUrl] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const load = useCallback(async (term: string, next: number) => {
        setBusy(true);
        setError('');
        try {
            const body = await request(
                `/admin/media/list?page=${next}&search=${encodeURIComponent(term)}`,
            );
            setItems((old) =>
                next === 1 ? body.data : [...old, ...body.data],
            );
            setMore(body.meta.current_page < body.meta.last_page);
            setPage(next);
        } catch (e) {
            setError((e as Error).message);
        }
        setBusy(false);
    }, []);

    useEffect(() => {
        if (!open) return;
        const timer = setTimeout(() => void load(search, 1), 250);
        return () => clearTimeout(timer);
    }, [open, search, load]);

    useEffect(() => {
        if (open) setPicked([]);
    }, [open]);

    const add = async (data: FormData) => {
        setBusy(true);
        setError('');
        try {
            const body = await request('/admin/media', {
                method: 'POST',
                body: data,
            });
            const created: MediaItem[] = body.data;
            setItems((old) => [...created, ...old]);
            setPicked((old) =>
                multiple ? [...old, ...created] : created.slice(0, 1),
            );
            setUrl('');
        } catch (e) {
            setError((e as Error).message);
        }
        setBusy(false);
    };

    const toggle = (item: MediaItem) =>
        setPicked((old) => {
            if (old.some((m) => m.id === item.id)) {
                return old.filter((m) => m.id !== item.id);
            }
            return multiple ? [...old, item] : [item];
        });

    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent
                dir={dir}
                className="flex max-h-[90vh] flex-col sm:max-w-3xl"
            >
                <DialogTitle>{t('media.library')}</DialogTitle>
                <DialogDescription>{t('media.rules')}</DialogDescription>
                <div className="flex flex-wrap gap-2">
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={t('table.search')}
                        aria-label={t('table.search')}
                        className="max-w-[220px]"
                    />
                    <Button asChild variant="outline" className={PILL}>
                        <label className="cursor-pointer">
                            <Upload />
                            {t('media.upload')}
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                multiple
                                className="sr-only"
                                onChange={(e) => {
                                    const data = new FormData();
                                    for (const f of e.target.files ?? []) {
                                        data.append('files[]', f);
                                    }
                                    e.target.value = '';
                                    if ([...data].length) void add(data);
                                }}
                            />
                        </label>
                    </Button>
                    <div className="flex min-w-[220px] flex-1 gap-2">
                        <Input
                            dir="ltr"
                            type="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://…"
                            aria-label={t('media.from_url')}
                        />
                        <Button
                            type="button"
                            variant="outline"
                            className={PILL}
                            disabled={!url}
                            onClick={() => {
                                const data = new FormData();
                                data.append('url', url);
                                void add(data);
                            }}
                        >
                            <Link2 />
                            {t('actions.add')}
                        </Button>
                    </div>
                </div>
                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
                <div className="grid min-h-40 grid-cols-3 content-start gap-3 overflow-y-auto sm:grid-cols-4">
                    {items.map((item) => {
                        const on = picked.some((m) => m.id === item.id);
                        return (
                            <button
                                key={item.id}
                                type="button"
                                aria-pressed={on}
                                title={item.name}
                                onClick={() => toggle(item)}
                                className={cn(
                                    'relative aspect-[4/3] overflow-hidden rounded-[10px] border-2 bg-muted',
                                    on ? 'border-orange' : 'border-transparent',
                                )}
                            >
                                <img
                                    src={sized(item.url, 320, 240)}
                                    alt={item.name}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                />
                                {on && (
                                    <span className="absolute end-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-orange text-black">
                                        <Check className="size-4" />
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
                <DialogFooter className="items-center gap-2">
                    {busy && <Spinner />}
                    {more && (
                        <Button
                            type="button"
                            variant="ghost"
                            disabled={busy}
                            onClick={() => void load(search, page + 1)}
                        >
                            {t('actions.load_more')}
                        </Button>
                    )}
                    <Button
                        type="button"
                        className={PILL}
                        disabled={!picked.length}
                        onClick={() => {
                            onChoose(picked);
                            onClose();
                        }}
                    >
                        {t('actions.choose')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/** One picture (value = id) or a gallery (value = list of ids). */
export function MediaInput({
    value,
    onChange,
    multiple = false,
}: {
    value: number | number[] | null;
    onChange: (value: any) => void;
    multiple?: boolean;
}) {
    const t = useT();
    const { previews, remember } = useContext(PreviewContext);
    const [open, setOpen] = useState(false);
    const ids = (Array.isArray(value) ? value : value ? [value] : []).map(
        Number,
    );

    return (
        <div className="flex flex-wrap items-center gap-3">
            {ids.map((id, i) => (
                <div
                    key={`${id}-${i}`}
                    className="relative aspect-[4/3] w-32 overflow-hidden rounded-[10px] border border-border bg-muted"
                >
                    {previews[id] && (
                        <img
                            src={sized(previews[id], 320, 240)}
                            alt=""
                            className="h-full w-full object-cover"
                        />
                    )}
                    <button
                        type="button"
                        aria-label={t('actions.remove')}
                        onClick={() =>
                            onChange(
                                multiple ? ids.filter((_, n) => n !== i) : null,
                            )
                        }
                        className="absolute end-1 top-1 grid size-6 place-items-center rounded-full bg-black/80 text-white"
                    >
                        <X className="size-3.5" />
                    </button>
                </div>
            ))}
            <Button
                type="button"
                variant="outline"
                className="h-auto min-h-10 rounded-[10px] border-dashed"
                onClick={() => setOpen(true)}
            >
                <ImagePlus />
                {t(ids.length && !multiple ? 'media.change' : 'media.choose')}
            </Button>
            <MediaDialog
                open={open}
                multiple={multiple}
                onClose={() => setOpen(false)}
                onChoose={(items) => {
                    remember(items);
                    onChange(
                        multiple
                            ? [...ids, ...items.map((m) => m.id)]
                            : items[0].id,
                    );
                }}
            />
        </div>
    );
}
