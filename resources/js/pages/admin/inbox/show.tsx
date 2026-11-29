import { Link, router, useForm } from '@inertiajs/react';
import { Mail, Phone, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { FieldInput } from '@/components/admin/fields';
import type { Errors } from '@/components/admin/fields';
import {
    ConfirmDelete,
    PageHeader,
    Panel,
    PILL,
    StatusBadge,
} from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import { useT } from '@/lib/admin/i18n';

interface Props {
    kind: 'messages' | 'quotes';
    item: {
        id: number;
        title: string;
        status: string;
        notes: string | null;
        assigned_to: number | null;
        message: string | null;
        details: Record<string, string | null>;
        items: Array<{
            kind: string;
            label: string;
            size: string | null;
            material: string | null;
            quantity: number;
        }>;
    };
    statuses: string[];
    users: Array<{ id: number; name: string }>;
}

export default function InboxShow({ kind, item, statuses, users }: Props) {
    const t = useT();
    const base = `/admin/${kind}`;
    const form = useForm<{
        status: string;
        assigned_to: number | null;
        notes: string;
    }>({
        status: item.status,
        assigned_to: item.assigned_to,
        notes: item.notes ?? '',
    });
    const errors = form.errors as Errors;
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(`${base}/${item.id}`, { preserveScroll: true });
    };
    const { email, phone } = item.details;

    return (
        <>
            <PageHeader
                title={item.title}
                actions={
                    <>
                        <Button asChild variant="outline" className={PILL}>
                            <Link href={base}>{t('actions.back')}</Link>
                        </Button>
                        {email && (
                            <Button asChild className={PILL}>
                                <a href={`mailto:${email}`}>
                                    <Mail />
                                    {t('inbox.reply')}
                                </a>
                            </Button>
                        )}
                        {phone && (
                            <Button asChild variant="outline" className={PILL}>
                                <a href={`tel:${phone.replace(/\s/g, '')}`}>
                                    <Phone />
                                    {t('inbox.call')}
                                </a>
                            </Button>
                        )}
                        <ConfirmDelete
                            name={item.title}
                            onConfirm={() =>
                                router.delete(`${base}/${item.id}`)
                            }
                            trigger={
                                <Button
                                    variant="outline"
                                    className={`${PILL} text-destructive`}
                                >
                                    <Trash2 />
                                    {t('actions.delete')}
                                </Button>
                            }
                        />
                    </>
                }
            />
            <div className="grid items-start gap-6 xl:grid-cols-[1fr_380px]">
                <div className="grid min-w-0 gap-6">
                    <Panel
                        title={t('form.details')}
                        actions={<StatusBadge value={item.status} />}
                    >
                        <dl className="grid gap-4 sm:grid-cols-2">
                            {Object.entries(item.details)
                                .filter(([, value]) => value)
                                .map(([key, value]) => (
                                    <div key={key}>
                                        <dt className="text-xs font-bold text-muted-foreground">
                                            {t(`fields.${key}`)}
                                        </dt>
                                        <dd dir="auto" className="break-words">
                                            {value}
                                        </dd>
                                    </div>
                                ))}
                        </dl>
                    </Panel>
                    {item.items.length > 0 && (
                        <Panel title={t('inbox.items')}>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[480px] text-sm">
                                    <thead>
                                        <tr className="border-b-2 border-border text-xs text-muted-foreground">
                                            {[
                                                'item',
                                                'size',
                                                'material',
                                                'quantity',
                                            ].map((key) => (
                                                <th
                                                    key={key}
                                                    className="px-2 py-2 text-start"
                                                >
                                                    {t(`fields.${key}`)}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {item.items.map((line, i) => (
                                            <tr
                                                key={i}
                                                className="border-b border-border last:border-0"
                                            >
                                                <td className="px-2 py-2 font-bold">
                                                    {line.label}
                                                </td>
                                                <td
                                                    dir="ltr"
                                                    className="px-2 py-2 text-start"
                                                >
                                                    {line.size ?? '—'}
                                                </td>
                                                <td className="px-2 py-2">
                                                    {line.material ?? '—'}
                                                </td>
                                                <td className="px-2 py-2 tabular-nums">
                                                    {line.quantity}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Panel>
                    )}
                    {item.message && (
                        <Panel title={t('fields.message')}>
                            <p dir="auto" className="whitespace-pre-wrap">
                                {item.message}
                            </p>
                        </Panel>
                    )}
                </div>
                <Panel title={t('inbox.follow_up')}>
                    <form onSubmit={submit} className="grid gap-4">
                        <FieldInput
                            field={{
                                name: 'status',
                                type: 'select',
                                required: true,
                                options: statuses.map((s) => ({
                                    value: s,
                                    label: t(`options.${s}`),
                                })),
                            }}
                            value={form.data.status}
                            path="status"
                            errors={errors}
                            onChange={(v) => form.setData('status', String(v))}
                        />
                        <FieldInput
                            field={{
                                name: 'assigned_to',
                                type: 'select',
                                options: users.map((u) => ({
                                    value: u.id,
                                    label: u.name,
                                })),
                            }}
                            value={form.data.assigned_to}
                            path="assigned_to"
                            errors={errors}
                            onChange={(v) =>
                                form.setData('assigned_to', v as number | null)
                            }
                        />
                        <FieldInput
                            field={{ name: 'notes', type: 'textarea' }}
                            value={form.data.notes}
                            path="notes"
                            errors={errors}
                            onChange={(v) => form.setData('notes', String(v))}
                        />
                        <Button className={PILL} disabled={form.processing}>
                            {t('actions.save')}
                        </Button>
                    </form>
                </Panel>
            </div>
        </>
    );
}
