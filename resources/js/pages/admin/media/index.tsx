import { router, useForm } from '@inertiajs/react';
import { Copy, Pencil, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import {
    ConfirmDelete,
    CONTROL,
    Empty,
    PageHeader,
    Pagination,
    Panel,
    PILL,
    SearchBox,
} from '@/components/admin/ui';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { sized } from '@/Data/images';
import { useDir, useT } from '@/lib/admin/i18n';

interface Item {
    id: number;
    url: string;
    name: string;
    external: boolean;
    size: number | null;
    width: number | null;
    height: number | null;
    alt: Record<string, { alt: string | null }>;
}

interface Props {
    media: {
        data: Item[];
        meta: {
            current_page: number;
            last_page: number;
            from: number | null;
            to: number | null;
            total: number;
        };
        links: { prev: string | null; next: string | null };
    };
    search: string;
}

/** Alternative text of one picture, in both languages. */
function AltDialog({ item, onClose }: { item: Item; onClose: () => void }) {
    const t = useT();
    const dir = useDir();
    const form = useForm({
        alt: { en: item.alt.en?.alt ?? '', ar: item.alt.ar?.alt ?? '' },
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(`/admin/media/${item.id}`, {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent dir={dir}>
                <DialogTitle>{t('media.alt')}</DialogTitle>
                <DialogDescription>{t('media.alt_help')}</DialogDescription>
                <form onSubmit={submit} className="grid gap-3">
                    <img
                        src={item.url}
                        alt=""
                        className="max-h-48 w-full rounded-[10px] object-contain"
                    />
                    {(['en', 'ar'] as const).map((code) => (
                        <label
                            key={code}
                            className="grid gap-1 text-sm font-bold"
                        >
                            {t(`languages.${code}`)}
                            <input
                                dir={code === 'ar' ? 'rtl' : 'ltr'}
                                className={CONTROL}
                                value={form.data.alt[code]}
                                onChange={(e) =>
                                    form.setData('alt', {
                                        ...form.data.alt,
                                        [code]: e.target.value,
                                    })
                                }
                            />
                        </label>
                    ))}
                    <DialogFooter>
                        <Button className={PILL} disabled={form.processing}>
                            {t('actions.save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function MediaLibrary({ media, search }: Props) {
    const t = useT();
    const [editing, setEditing] = useState<Item | null>(null);
    const [url, setUrl] = useState('');
    const upload = useForm<{ files: File[]; url: string }>({
        files: [],
        url: '',
    });
    const error = Object.values(upload.errors)[0] as string | undefined;

    const send = (data: { files?: File[]; url?: string }) =>
        router.post('/admin/media', data, {
            preserveScroll: true,
            onStart: () => upload.clearErrors(),
            onError: (errors) =>
                upload.setError(errors as Record<'files' | 'url', string>),
            onSuccess: () => setUrl(''),
        });

    return (
        <>
            <PageHeader
                title={t('nav.media')}
                description={t('media.rules')}
                actions={
                    <Button asChild className={PILL}>
                        <label className="cursor-pointer">
                            {upload.processing ? <Spinner /> : <Upload />}
                            {t('media.upload')}
                            <input
                                type="file"
                                multiple
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                className="sr-only"
                                onChange={(e) => {
                                    const files = [...(e.target.files ?? [])];
                                    e.target.value = '';
                                    if (files.length) send({ files });
                                }}
                            />
                        </label>
                    </Button>
                }
            />
            <Panel>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <SearchBox value={search} />
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (url) send({ url });
                        }}
                        className="flex w-full max-w-md gap-2"
                    >
                        <input
                            dir="ltr"
                            type="url"
                            className={CONTROL}
                            placeholder="https://…"
                            aria-label={t('media.from_url')}
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                        />
                        <Button variant="outline" className={PILL}>
                            {t('actions.add')}
                        </Button>
                    </form>
                </div>
                <InputError message={error} className="mb-3" />
                {media.data.length === 0 ? (
                    <Empty text={t('table.empty')} />
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
                        {media.data.map((item) => (
                            <figure
                                key={item.id}
                                className="overflow-hidden rounded-[10px] border border-border"
                            >
                                <img
                                    src={sized(item.url, 400, 300)}
                                    alt={item.alt.en?.alt ?? ''}
                                    loading="lazy"
                                    className="aspect-[4/3] w-full bg-muted object-cover"
                                />
                                <figcaption className="grid gap-1 p-2">
                                    <span
                                        dir="ltr"
                                        title={item.name}
                                        className="truncate text-xs font-bold"
                                    >
                                        {item.name}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {item.external
                                            ? t('media.external')
                                            : `${item.width ?? '?'}×${item.height ?? '?'} · ${Math.round((item.size ?? 0) / 1024)} KB`}
                                    </span>
                                    <div className="flex justify-end gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 rounded-full"
                                            aria-label={t('media.copy')}
                                            onClick={() => {
                                                void navigator.clipboard
                                                    .writeText(
                                                        new URL(
                                                            item.url,
                                                            location.origin,
                                                        ).href,
                                                    )
                                                    .then(() =>
                                                        toast.success(
                                                            t('media.copied'),
                                                        ),
                                                    );
                                            }}
                                        >
                                            <Copy />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 rounded-full"
                                            aria-label={t('media.alt')}
                                            onClick={() => setEditing(item)}
                                        >
                                            <Pencil />
                                        </Button>
                                        <ConfirmDelete
                                            name={item.name}
                                            onConfirm={() =>
                                                router.delete(
                                                    `/admin/media/${item.id}`,
                                                    { preserveScroll: true },
                                                )
                                            }
                                            trigger={
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 rounded-full text-destructive"
                                                    aria-label={t(
                                                        'actions.delete',
                                                    )}
                                                >
                                                    <Trash2 />
                                                </Button>
                                            }
                                        />
                                    </div>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                )}
                <Pagination
                    page={{
                        ...media.meta,
                        prev_page_url: media.links.prev,
                        next_page_url: media.links.next,
                    }}
                />
            </Panel>
            {editing && (
                <AltDialog item={editing} onClose={() => setEditing(null)} />
            )}
        </>
    );
}
