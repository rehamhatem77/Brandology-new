import { Link, usePage } from '@inertiajs/react';
import {
    BadgeCheck,
    Briefcase,
    Building2,
    FileStack,
    Newspaper,
    Sparkles,
} from 'lucide-react';
import { Empty, PageHeader, Panel, StatusBadge } from '@/components/admin/ui';
import { useT } from '@/lib/admin/i18n';
import { cn } from '@/lib/utils';

interface Entry {
    id: number;
    title: string;
    text: string;
    status: string;
    date: string;
}

interface Props {
    stats: Array<{ key: string; count: number }>;
    messages: Entry[] | null;
    quotes: Entry[] | null;
    trend: Array<{ date: string; messages: number; quotes: number }> | null;
    activity: Array<{
        id: number;
        user: string | null;
        action: string;
        type: string;
        label: string;
        date: string;
    }>;
}

const ICONS: Record<string, typeof Sparkles> = {
    services: Sparkles,
    projects: Briefcase,
    signs: BadgeCheck,
    clients: Building2,
    posts: Newspaper,
    pages: FileStack,
};
const TILES = [
    'bg-orange text-black',
    'bg-black text-white dark:bg-ink-2',
    'bg-yellow text-black',
];

function List({ kind, items }: { kind: string; items: Entry[] }) {
    const t = useT();

    return (
        <Panel
            title={t(`nav.${kind}`)}
            actions={
                <Link
                    href={`/admin/${kind}`}
                    className="text-sm font-bold underline decoration-orange decoration-2 underline-offset-4"
                >
                    {t('actions.view_all')}
                </Link>
            }
        >
            {items.length === 0 ? (
                <Empty text={t(`dashboard.no_${kind}`)} />
            ) : (
                <ul className="divide-y divide-border">
                    {items.map((item) => (
                        <li key={item.id}>
                            <Link
                                href={`/admin/${kind}/${item.id}`}
                                className="flex items-center justify-between gap-3 py-3 hover:text-orange"
                            >
                                <span className="min-w-0">
                                    <b className="block truncate">
                                        {item.title}
                                    </b>
                                    <span className="block truncate text-sm text-muted-foreground">
                                        {item.text}
                                    </span>
                                </span>
                                <span className="grid shrink-0 justify-items-end gap-1">
                                    <StatusBadge value={item.status} />
                                    <span className="text-xs text-muted-foreground">
                                        {item.date}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </Panel>
    );
}

/** Two bars a day: messages and quote requests of the last two weeks. */
function Trend({ days }: { days: NonNullable<Props['trend']> }) {
    const t = useT();
    const max = Math.max(1, ...days.flatMap((d) => [d.messages, d.quotes]));
    const series = [
        ['messages', 'bg-orange'],
        ['quotes', 'bg-blue'],
    ] as const;

    return (
        <Panel
            title={t('dashboard.trend')}
            actions={
                <ul className="flex gap-4 text-sm">
                    {series.map(([key, color]) => (
                        <li key={key} className="flex items-center gap-1.5">
                            <span className={cn('size-3 rounded-sm', color)} />
                            {t(`nav.${key}`)} (
                            {days.reduce((n, d) => n + d[key], 0)})
                        </li>
                    ))}
                </ul>
            }
        >
            <div className="flex h-36 items-end gap-1.5" dir="ltr">
                {days.map((d) => (
                    <div
                        key={d.date}
                        title={`${d.date} — ${t('nav.messages')}: ${d.messages}, ${t('nav.quotes')}: ${d.quotes}`}
                        className="flex h-full flex-1 flex-col justify-end gap-1"
                    >
                        <div className="flex flex-1 items-end justify-center gap-0.5 border-b border-border">
                            {series.map(([key, color]) => (
                                <span
                                    key={key}
                                    className={cn(
                                        'w-full max-w-3 rounded-t-[4px]',
                                        color,
                                    )}
                                    style={{
                                        height: `${(d[key] / max) * 100}%`,
                                    }}
                                />
                            ))}
                        </div>
                        <span className="text-center text-[10px] text-muted-foreground tabular-nums">
                            {d.date.slice(8)}
                        </span>
                    </div>
                ))}
            </div>
        </Panel>
    );
}

export default function Dashboard({
    stats,
    messages,
    quotes,
    trend,
    activity,
}: Props) {
    const t = useT();
    const user = usePage().props.auth.user;

    return (
        <>
            <PageHeader
                title={t('dashboard.welcome', { name: user?.name ?? '' })}
                description={t('dashboard.intro')}
            />
            {stats.length > 0 && (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-6">
                    {stats.map(({ key, count }, i) => {
                        const Icon = ICONS[key] ?? Sparkles;
                        return (
                            <Link
                                key={key}
                                href={`/admin/${key}`}
                                className={cn(
                                    'grid gap-2 rounded-[28px_10px_28px_10px] p-5 transition-[border-radius,transform] duration-500 hover:-translate-y-1 hover:rounded-[10px_28px_10px_28px]',
                                    TILES[i % TILES.length],
                                )}
                            >
                                <Icon className="size-6" />
                                <b className="font-display text-4xl font-black tabular-nums">
                                    {count}
                                </b>
                                <span className="text-sm font-bold">
                                    {t(`nav.${key}`)}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            )}
            {trend && <Trend days={trend} />}
            {messages && quotes && (
                <div className="grid gap-6 xl:grid-cols-2">
                    <List kind="messages" items={messages} />
                    <List kind="quotes" items={quotes} />
                </div>
            )}
            <Panel title={t('dashboard.activity')}>
                {activity.length === 0 ? (
                    <Empty text={t('dashboard.no_activity')} />
                ) : (
                    <ul className="grid gap-3 text-sm">
                        {activity.map((a) => (
                            <li
                                key={a.id}
                                className="flex flex-wrap items-center gap-2"
                            >
                                <span className="size-2 rounded-full bg-orange" />
                                <b>{a.user ?? '—'}</b>
                                <span>{t(`activity.${a.action}`)}</span>
                                <span className="text-muted-foreground">
                                    {t(`activity.types.${a.type}`)}
                                </span>
                                <span>“{a.label}”</span>
                                <span className="ms-auto text-xs text-muted-foreground">
                                    {a.date}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        </>
    );
}
