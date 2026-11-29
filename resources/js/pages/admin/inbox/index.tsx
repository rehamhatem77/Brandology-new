import { Link } from '@inertiajs/react';
import {
    Empty,
    PageHeader,
    Pagination,
    Panel,
    SearchBox,
    StatusBadge,
} from '@/components/admin/ui';
import type { Paginated } from '@/components/admin/ui';
import { useT } from '@/lib/admin/i18n';
import { cn } from '@/lib/utils';

interface Item {
    id: number;
    name: string;
    email: string;
    summary: string;
    status: string;
    date: string;
}

interface Props {
    kind: 'messages' | 'quotes';
    items: Paginated<Item>;
    statuses: string[];
    filters: { status: string; search: string };
}

export default function Inbox({ kind, items, statuses, filters }: Props) {
    const t = useT();
    const base = `/admin/${kind}`;

    return (
        <>
            <PageHeader
                title={t(`nav.${kind}`)}
                description={t(`inbox.${kind}_help`)}
            />
            <nav
                aria-label={t('fields.status')}
                className="flex flex-wrap gap-2"
            >
                {['', ...statuses].map((status) => (
                    <Link
                        key={status || 'all'}
                        href={status ? `${base}?status=${status}` : base}
                        aria-current={
                            filters.status === status ? 'page' : undefined
                        }
                        className="rounded-full border-2 border-border bg-card px-4 py-1.5 text-sm font-bold hover:border-orange aria-[current=page]:border-orange aria-[current=page]:bg-orange aria-[current=page]:text-black"
                    >
                        {t(status ? `options.${status}` : 'common.all')}
                    </Link>
                ))}
            </nav>
            <Panel>
                <div className="mb-4">
                    <SearchBox
                        key={kind + filters.status}
                        value={filters.search}
                        query={filters.status ? { status: filters.status } : {}}
                    />
                </div>
                {items.data.length === 0 ? (
                    <Empty text={t(`dashboard.no_${kind}`)} />
                ) : (
                    <ul className="divide-y divide-border">
                        {items.data.map((item) => (
                            <li key={item.id}>
                                <Link
                                    href={`${base}/${item.id}`}
                                    className={cn(
                                        'grid items-center gap-2 py-3 hover:bg-accent/60 md:grid-cols-[1fr_1.5fr_auto_auto] md:gap-4 md:px-3',
                                        item.status === 'new' &&
                                            'border-s-4 border-orange ps-3',
                                    )}
                                >
                                    <span className="min-w-0">
                                        <b className="block truncate">
                                            {item.name}
                                        </b>
                                        <span
                                            dir="ltr"
                                            className="block truncate text-start text-xs text-muted-foreground"
                                        >
                                            {item.email}
                                        </span>
                                    </span>
                                    <span className="truncate text-sm">
                                        {item.summary}
                                    </span>
                                    <StatusBadge value={item.status} />
                                    <span
                                        dir="ltr"
                                        className="text-xs text-muted-foreground tabular-nums"
                                    >
                                        {item.date}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
                <Pagination page={items} />
            </Panel>
        </>
    );
}
