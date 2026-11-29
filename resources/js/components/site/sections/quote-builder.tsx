import { router, useForm } from '@inertiajs/react';
import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { SignArt } from '@/components/site/Cards';
import Field from '@/components/site/Field';
import Title from '@/components/site/Typography';
import {
    ArrowLink,
    Button,
    Eyebrow,
    L,
    Section,
    tagColors,
} from '@/components/site/ui';
import {
    useServices,
    useSignMeta,
    useSigns,
    useSite,
} from '@/lib/site/content';
import { useLang } from '@/lib/site/i18n';
import { useQuote } from '@/lib/site/quote';
import type { SectionProps } from './types';

interface Line {
    kind: string;
    label: string;
    size?: string;
    material?: string;
    qty: number;
}

/** The request as plain text, for WhatsApp and e-mail. */
function buildText(
    reference: string,
    contact: Record<string, string | boolean>,
    items: Line[],
    q: Record<string, any>,
) {
    const out = [
        `${q.msgHead} — ${reference}`,
        '',
        `${q.name}: ${contact.name}`,
    ];
    if (contact.company) out.push(`${q.company}: ${contact.company}`);
    out.push(`${q.email}: ${contact.email}`, `${q.phone}: ${contact.phone}`);
    if (contact.location) out.push(`${q.location}: ${contact.location}`);
    if (contact.needed_by) out.push(`${q.deadline}: ${contact.needed_by}`);
    if (contact.wants_installation) out.push(`${q.install}: ${q.yes}`);
    if (contact.wants_survey) out.push(`${q.survey}: ${q.yes}`);
    if (items.length)
        out.push(
            '',
            ...items.map(
                (i, n) =>
                    `${n + 1}. ${i.label}${i.kind === 'sign' ? ` — ${i.size} · ${i.material} · ×${i.qty}` : ''}`,
            ),
        );
    if (contact.message) out.push('', `${q.notesShort}: ${contact.message}`);
    return out.join('\n');
}

function ItemRow({ item, index }: any) {
    const { __ } = useLang();
    const q = __<Record<string, any>>('quote');
    const signs = useSigns();
    const { materials } = useSignMeta();
    const services = useServices();
    const { update, remove } = useQuote();
    const optLabel =
        'grid gap-1 font-mono text-[11px] uppercase tracking-[.08em] text-dim rtl:font-arabic';
    const optInput =
        'min-h-11 rounded-[10px] border-2 border-line bg-surface px-2.5 py-2 font-body text-[15px] text-fg focus:border-orange focus:outline-none';
    const removeBtn = (name: any) => (
        <button
            type="button"
            onClick={() => remove(index)}
            aria-label={`${q.remove} ${name}`}
            className="h-11 w-11 rounded-[10px] border-2 border-line bg-surface text-[22px] text-dim hover:border-danger hover:text-danger"
        >
            ×
        </button>
    );

    if (item.kind === 'sign') {
        const s = signs.find((x) => x.code === item.id);
        if (!s) return null;
        return (
            <div className="grid grid-cols-[72px_1fr_44px] items-start gap-4 border-b border-line py-[18px]">
                <L
                    to={`/safety-signs/${s.code}`}
                    className="grid h-[72px] w-[72px] place-items-center rounded-[10px] bg-surface2"
                >
                    <SignArt
                        sign={s}
                        className="block h-[70%] w-[70%] [&>svg]:h-full [&>svg]:w-full"
                    />
                </L>
                <div className="grid min-w-0 gap-1.5">
                    <span className="font-mono text-[11px] tracking-[.12em] text-dim uppercase rtl:font-arabic">
                        {q.sign}
                    </span>
                    <L
                        to={`/safety-signs/${s.code}`}
                        className="text-[17px] no-underline hover:text-orange"
                    >
                        <b>{s.code}</b> {s.name}
                    </L>
                    <div className="mt-1.5 flex flex-wrap gap-2.5">
                        <label className={optLabel}>
                            {q.size}
                            <select
                                className={optInput}
                                value={item.size}
                                onChange={(e) =>
                                    update(index, { size: e.target.value })
                                }
                            >
                                {s.sizes.map((z) => (
                                    <option key={z}>{z}</option>
                                ))}
                            </select>
                        </label>
                        <label className={optLabel}>
                            {q.material}
                            <select
                                className={optInput}
                                value={item.material}
                                onChange={(e) =>
                                    update(index, { material: e.target.value })
                                }
                            >
                                {s.mats.map((m) => (
                                    <option key={m} value={m}>
                                        {materials.find((x) => x.id === m)
                                            ?.label ?? m}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={optLabel}>
                            {q.qty}
                            <input
                                className={`${optInput} w-[90px]`}
                                type="number"
                                min="1"
                                max="9999"
                                inputMode="numeric"
                                defaultValue={item.qty}
                                key={item.qty}
                                onBlur={(e) =>
                                    update(index, {
                                        qty: Math.max(
                                            1,
                                            Math.min(
                                                9999,
                                                Math.round(+e.target.value) ||
                                                    1,
                                            ),
                                        ),
                                    })
                                }
                            />
                        </label>
                    </div>
                </div>
                {removeBtn(s.code)}
            </div>
        );
    }
    const s = services.find((x) => x.id === item.id);
    if (!s) return null;
    return (
        <div className="grid grid-cols-[72px_1fr_44px] items-start gap-4 border-b border-line py-[18px]">
            <span
                className={`grid h-[72px] w-[72px] place-items-center rounded-[10px] font-display text-[28px] font-black ${tagColors[s.color]}`}
            >
                {s.title.charAt(0)}
            </span>
            <div className="grid min-w-0 gap-1.5">
                <span className="font-mono text-[11px] tracking-[.12em] text-dim uppercase rtl:font-arabic">
                    {q.service}
                </span>
                <L
                    to={`/services/${s.id}`}
                    className="text-[17px] font-bold no-underline hover:text-orange"
                >
                    {s.title}
                </L>
                <p className="text-sm text-dim">{s.intro}</p>
            </div>
            {removeBtn(s.title)}
        </div>
    );
}

/** The quote list and the request form. Requests arrive in the dashboard inbox. */
export default function QuoteBuilder({
    section: { content: c },
}: SectionProps) {
    const { __, choice, to } = useLang();
    const q = __<Record<string, any>>('quote');
    const signs = useSigns();
    const services = useServices();
    const { materials } = useSignMeta();
    const { settings } = useSite();
    const { items, clear, history, saveHistory } = useQuote();
    const form = useForm({
        name: '',
        company: '',
        email: '',
        phone: '',
        location: '',
        needed_by: '',
        wants_installation: false,
        wants_survey: false,
        message: '',
        website: '',
    });
    const [failed, setFailed] = useState('');
    /** what was just submitted, kept until the server confirms it */
    const pending = useRef<{
        data: Record<string, string | boolean>;
        lines: Line[];
    } | null>(null);
    const [done, setDone] = useState<{
        reference: string;
        text: string;
    } | null>(null);

    // fill in the contact details used last time
    useEffect(() => {
        const last = history()[0];
        if (last) form.setData((data) => ({ ...data, ...last.contact }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [history]);

    type Key =
        | 'name'
        | 'company'
        | 'email'
        | 'phone'
        | 'location'
        | 'needed_by'
        | 'message';
    const bind = (key: Key) => ({
        value: form.data[key],
        error: form.errors[key],
        onChange: (e: ChangeEvent<HTMLInputElement>) =>
            form.setData(key, e.target.value),
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setFailed('');
        const lines: Line[] = items.map((i) =>
            i.kind === 'sign'
                ? {
                      kind: 'sign',
                      label: `${i.id} ${signs.find((x) => x.code === i.id)?.name ?? ''}`,
                      size: i.size,
                      material:
                          materials.find((m) => m.id === i.material)?.label ??
                          i.material,
                      qty: i.qty,
                  }
                : {
                      kind: 'service',
                      label: services.find((x) => x.id === i.id)?.title ?? i.id,
                      qty: 1,
                  },
        );
        pending.current = { data: { ...form.data }, lines };
        // the list travels with the form
        form.transform((data) => ({
            ...data,
            items: items.map((i) => ({ ...i })),
        }));
        form.post(to('/quote'), {
            preserveScroll: true,
            preserveState: true,
            onError: (errors) => {
                setFailed(Object.values(errors)[0] ?? q.sentFail);
                document.getElementById(Object.keys(errors)[0])?.focus();
            },
        });
    };

    // the server answers with the reference number of the saved request
    useEffect(
        () =>
            router.on('flash', (event) => {
                const reference = (event as CustomEvent).detail?.flash
                    ?.quoteReference as string | undefined;
                if (!reference || !pending.current) return;
                const { data, lines } = pending.current;
                pending.current = null;
                saveHistory({
                    ref: reference,
                    createdAt: new Date().toISOString(),
                    contact: {
                        name: data.name,
                        company: data.company,
                        email: data.email,
                        phone: data.phone,
                    },
                });
                setDone({
                    reference,
                    text: buildText(reference, data, lines, q),
                });
                clear();
                window.scrollTo({ top: 0 });
            }),
        [clear, saveHistory, q],
    );

    return (
        <Section>
            {done ? (
                <div className="grid items-start gap-12 lg:grid-cols-2">
                    <div className="grid gap-3.5 rounded-[10px] bg-black p-10 text-white">
                        <Eyebrow>{q.doneTitle}</Eyebrow>
                        <p className="text-grey-400">{q.doneRef}</p>
                        <b
                            dir="ltr"
                            className="font-mono text-[clamp(28px,4vw,44px)] font-extrabold text-orange"
                            style={{ textAlign: 'start' }}
                        >
                            {done.reference}
                        </b>
                        <p className="text-yellow">{q.sentOk}</p>
                        <p className="text-grey-400">{q.doneText}</p>
                        <div className="flex flex-wrap gap-3">
                            <Button
                                href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(done.text)}`}
                                target="_blank"
                                rel="noopener"
                            >
                                {q.wa}
                            </Button>
                            <Button
                                href={`mailto:${settings.email}?subject=${encodeURIComponent(`${q.msgHead} ${done.reference}`)}&body=${encodeURIComponent(done.text)}`}
                                variant="outlineDark"
                            >
                                {q.mail}
                            </Button>
                        </div>
                    </div>
                    <div className="grid gap-4">
                        <Title level="card">{q.summary}</Title>
                        <pre className="m-0 overflow-x-auto rounded-[10px] border border-line bg-surface2 p-5 font-mono text-sm leading-[1.7] whitespace-pre-wrap rtl:font-arabic">
                            {done.text}
                        </pre>
                        <button
                            type="button"
                            onClick={() => {
                                form.reset('message');
                                setDone(null);
                            }}
                            className="justify-self-start font-display text-sm font-bold tracking-[.05em] text-orange uppercase rtl:font-arabic"
                        >
                            {q.again} →
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid items-start gap-12 lg:grid-cols-[1.2fr_1fr]">
                    <div>
                        <Title level="panel" className="mb-5">
                            {q.list}
                        </Title>
                        {items.length ? (
                            <div className="border-t-2 border-fg">
                                {items.map((it, i) => (
                                    <ItemRow
                                        key={`${it.kind}${it.id}${it.size}${it.material}`}
                                        item={it}
                                        index={i}
                                    />
                                ))}
                                <div className="flex items-center justify-between py-4 font-mono text-[13px] text-dim rtl:font-arabic">
                                    <span>
                                        {choice('quote.lines', items.length)}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={clear}
                                        className="min-h-11 font-body text-sm font-bold text-danger underline"
                                    >
                                        {q.clear}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="grid justify-items-start gap-3.5 rounded-[10px] border-2 border-dashed border-line px-7 py-10">
                                <Title level="card">{q.empty}</Title>
                                <p className="max-w-[52ch] text-dim">
                                    {q.emptyHint}
                                </p>
                                <div className="flex flex-wrap gap-3">
                                    <Button to="/safety-signs">
                                        {q.browseSigns}
                                    </Button>
                                    <Button to="/services" variant="outline">
                                        {q.browseSvcs}
                                    </Button>
                                </div>
                            </div>
                        )}
                        <div className="mt-10 grid gap-3.5">
                            <Eyebrow>{c.how}</Eyebrow>
                            <ol className="grid list-decimal gap-2 ps-5 text-dim">
                                {(c.steps as string[]).map((s) => (
                                    <li key={s}>{s}</li>
                                ))}
                            </ol>
                            <ArrowLink to="/safety-signs">
                                {q.browseSigns}
                            </ArrowLink>
                        </div>
                    </div>

                    <form
                        noValidate
                        onSubmit={submit}
                        className="grid gap-5 rounded-[10px] border-2 border-fg bg-surface p-7 sm:p-10 lg:sticky lg:top-[100px]"
                    >
                        <Title level="panel">{q.details}</Title>
                        <Field
                            id="name"
                            label={`${q.name} *`}
                            autoComplete="name"
                            {...bind('name')}
                        />
                        <Field
                            id="company"
                            label={q.company}
                            autoComplete="organization"
                            {...bind('company')}
                        />
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                id="email"
                                type="email"
                                dir="ltr"
                                label={`${q.email} *`}
                                autoComplete="email"
                                {...bind('email')}
                            />
                            <Field
                                id="phone"
                                type="tel"
                                dir="ltr"
                                label={`${q.phone} *`}
                                autoComplete="tel"
                                {...bind('phone')}
                            />
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                id="location"
                                label={q.location}
                                {...bind('location')}
                            />
                            <Field
                                id="needed_by"
                                type="date"
                                label={q.deadline}
                                min={new Date().toISOString().slice(0, 10)}
                                {...bind('needed_by')}
                            />
                        </div>
                        <div className="flex flex-wrap gap-5">
                            {(
                                [
                                    ['wants_installation', q.install],
                                    ['wants_survey', q.survey],
                                ] as const
                            ).map(([key, label]) => (
                                <label
                                    key={key}
                                    className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]"
                                >
                                    <input
                                        type="checkbox"
                                        className="h-5 w-5 accent-orange"
                                        checked={form.data[key]}
                                        onChange={(e) =>
                                            form.setData(key, e.target.checked)
                                        }
                                    />
                                    {label}
                                </label>
                            ))}
                        </div>
                        <Field
                            id="message"
                            as="textarea"
                            rows={4}
                            label={q.notes}
                            {...bind('message')}
                        />
                        <input
                            type="text"
                            name="website"
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                            className="sr-only"
                            value={form.data.website}
                            onChange={(e) =>
                                form.setData('website', e.target.value)
                            }
                        />
                        {failed && (
                            <p role="alert" className="text-sm text-danger">
                                {failed}
                            </p>
                        )}
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="justify-self-start"
                        >
                            {form.processing ? q.sending : q.send}
                        </Button>
                    </form>
                </div>
            )}
        </Section>
    );
}
