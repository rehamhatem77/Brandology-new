import { Link, router } from '@inertiajs/react';
import { Check, Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import {
    ConfirmDelete,
    Empty,
    PageHeader,
    Pagination,
    Panel,
    PILL,
    SearchBox,
    StatusBadge,
} from '@/components/admin/ui';
import type { Paginated } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import { sized } from '@/Data/images';
import { useT } from '@/lib/admin/i18n';
import { cn } from '@/lib/utils';

interface Column {
    key: string;
    type: 'text' | 'code' | 'image' | 'avatar' | 'bool' | 'status';
}

interface Row {
    id: number;
    cells: Record<string, any>;
}

interface Props {
    resource: { name: string; query: Record<string, string> };
    columns: Column[];
    rows: Paginated<Row>;
    search: string;
}

const CATEGORY_TYPES = [
    'service',
    'post',
    'client_sector',
    'sign_type',
    'sign_material',
    'sign_sector',
];

function Cell({ column, value }: { column: Column; value: any }) {
    const t = useT();

    switch (column.type) {
        case 'image':
        case 'avatar':
            return value ? (
                <img
                    src={sized(value, 160, 120)}
                    alt=""
                    loading="lazy"
                    className={cn(
                        'h-11 object-cover',
                        column.type === 'avatar'
                            ? 'w-11 rounded-full'
                            : 'w-16 rounded-[8px]',
                    )}
                />
            ) : (
                <span
                    className={cn(
                        'block h-11 bg-muted',
                        column.type === 'avatar'
                            ? 'w-11 rounded-full'
                            : 'w-16 rounded-[8px]',
                    )}
                />
            );
        case 'bool':
            return value ? (
                <Check
                    className="size-5 text-green"
                    aria-label={t('common.yes')}
                />
            ) : (
                <Minus
                    className="size-5 text-muted-foreground"
                    aria-label={t('common.no')}
                />
            );
        case 'status':
            return <StatusBadge value={value} />;
        case 'code':
            return (
                <code dir="ltr" className="font-mono text-xs">
                    {value}
                </code>
            );
        default:
            return <span>{value ?? '—'}</span>;
    }
}

/** List screen shared by every resource. */
export default function Index({ resource, columns, rows, search }: Props) {
    const t = useT();
    const base = `/admin/${resource.name}`;
    const query = new URLSearchParams(resource.query).toString();
    const suffix = query ? `?${query}` : '';
    const title = t(`resources.${resource.name}.many`);

    return (
        <>
            <PageHeader
                title={title}
                description={t(`resources.${resource.name}.help`)}
                actions={
                    <Button asChild className={PILL}>
                        <Link href={`${base}/create${suffix}`}>
                            <Plus />
                            {t('form.new', {
                                name: t(`resources.${resource.name}.one`),
                            })}
                        </Link>
                    </Button>
                }
            />
            {resource.name === 'categories' && (
                <nav
                    aria-label={t('fields.category_type')}
                    className="flex flex-wrap gap-2"
                >
                    {CATEGORY_TYPES.map((type) => (
                        <Link
                            key={type}
                            href={`${base}?type=${type}`}
                            aria-current={
                                resource.query.type === type
                                    ? 'page'
                                    : undefined
                            }
                            className="rounded-full border-2 border-border bg-card px-4 py-1.5 text-sm font-bold hover:border-orange aria-[current=page]:border-orange aria-[current=page]:bg-orange aria-[current=page]:text-black"
                        >
                            {t(`category_types.${type}`)}
                        </Link>
                    ))}
                </nav>
            )}
            <Panel>
                <div className="mb-4">
                    <SearchBox
                        key={suffix + resource.name}
                        value={search}
                        query={resource.query}
                    />
                </div>
                {rows.data.length === 0 ? (
                    <Empty text={t('table.empty')} />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[560px] text-sm">
                            <thead>
                                <tr className="border-b-2 border-border text-start">
                                    {columns.map((c) => (
                                        <th
                                            key={c.key}
                                            className="px-3 py-2 text-start text-xs font-bold text-muted-foreground"
                                        >
                                            {t(`fields.${c.key}`)}
                                        </th>
                                    ))}
                                    <th className="px-3 py-2">
                                        <span className="sr-only">
                                            {t('table.actions')}
                                        </span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.data.map((row) => (
                                    <tr
                                        key={row.id}
                                        className="border-b border-border last:border-0 hover:bg-accent/60"
                                    >
                                        {columns.map((c) => (
                                            <td
                                                key={c.key}
                                                className="max-w-[320px] px-3 py-2.5 align-middle"
                                            >
                                                <Cell
                                                    column={c}
                                                    value={row.cells[c.key]}
                                                />
                                            </td>
                                        ))}
                                        <td className="px-3 py-2.5">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    asChild
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-9 rounded-full"
                                                >
                                                    <Link
                                                        href={`${base}/${row.id}/edit${suffix}`}
                                                        aria-label={t(
                                                            'actions.edit',
                                                        )}
                                                    >
                                                        <Pencil />
                                                    </Link>
                                                </Button>
                                                <ConfirmDelete
                                                    name={String(
                                                        row.cells.title ??
                                                            row.cells.name ??
                                                            row.cells.code ??
                                                            row.cells.label ??
                                                            '',
                                                    )}
                                                    onConfirm={() =>
                                                        router.delete(
                                                            `${base}/${row.id}${suffix}`,
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                    trigger={
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-9 rounded-full text-destructive"
                                                            aria-label={t(
                                                                'actions.delete',
                                                            )}
                                                        >
                                                            <Trash2 />
                                                        </Button>
                                                    }
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination page={rows} />
            </Panel>
        </>
    );
}
