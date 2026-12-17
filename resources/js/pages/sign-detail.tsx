import { useSignMeta, useSigns } from '@/lib/site/content';
import { useEffect, useState } from 'react';
import { hasDrawing } from '@/Data/signs';
import { ProductCard, SignArt, defaultSize } from '@/components/site/Cards';
import {
    CtaBand,
    PageHero,
    NotFound,
    Section,
    SectionHead,
    Tag,
} from '@/components/site/ui';
import { useLang } from '@/lib/site/i18n';
import { useQuote } from '@/lib/site/quote';

/** /safety-signs/{code} */
export default function SignDetail({ code = '' }: { code?: string }) {
    const { __ } = useLang();
    const { add, toast } = useQuote();
    const signs = useSigns();
    const meta = useSignMeta();
    const d = __<Record<string, string>>('signs.detail');
    const s = signs.find((x) => x.code === code.toUpperCase());
    const [size, setSize] = useState(s ? defaultSize(s) : '');
    const [mat, setMat] = useState(s?.mats[0]);
    const [qty, setQty] = useState(1);
    const [view, setView] = useState(0);
    useEffect(() => {
        setSize(s ? defaultSize(s) : '');
        setMat(s?.mats[0]);
        setQty(1);
        setView(0);
    }, [code]); // reset when moving to another sign
    if (!s) return <NotFound back="/safety-signs" />;

    // The drawing comes first; uploaded photos follow it in the gallery.
    const photos = s.image ? [s.image, ...s.gallery] : [];
    const items: string[] = [...(hasDrawing(s) ? ['drawing'] : []), ...photos];
    const current = items[Math.min(view, items.length - 1)] ?? 'drawing';
    const photo = current === 'drawing' ? undefined : current;

    const term = (list: typeof meta.types, id: string) =>
        list.find((x) => x.id === id);
    const type = term(meta.types, s.type);
    const material = (id: string, part: 'label' | 'description' = 'label') =>
        term(meta.materials, id)?.[part] ?? '';
    const related = signs
        .filter((x) => x.type === s.type && x.code !== s.code)
        .concat(signs.filter((x) => x.type !== s.type))
        .slice(0, 4);
    const clampQty = (v: any) =>
        Math.max(1, Math.min(9999, Math.round(+v) || 1));
    const submit = (e: any) => {
        e.preventDefault();
        const q = clampQty(qty);
        setQty(q);
        add({ kind: 'sign', id: s.code, size, material: mat, qty: q });
        toast(`${__('common.added')}: ${s.code} × ${q}`);
    };
    const rows = [
        [d.std, `ISO 7010 · ${s.code}`],
        [d.type, type?.label],
        [d.shape, type?.description],
        [
            d.mats,
            s.mats
                .map((m) => `${material(m)} — ${material(m, 'description')}`)
                .join('\n'),
        ],
        [d.sizes, s.sizes.join(' · ')],
        [d.sectors, s.sec.map((x) => term(meta.sectors, x)?.label).join(' · ')],
        [d.fixing, d.fixingVal],
    ];
    const label = 'field-label';

    return (
        <>
            <PageHero
                compact
                crumbs={[
                    [__('nav.home'), '/'],
                    [__('nav.signs'), '/safety-signs'],
                    [s.code],
                ]}
                tag={<Tag color={type?.color}>{type?.label}</Tag>}
                title={s.name}
                lead={s.use}
                actions={null}
                visual={
                    <div className="relative grid h-full w-full place-items-center rounded-[64px_18px_64px_18px] bg-white">
                        {photo ? (
                            <img
                                src={photo}
                                alt={`${s.code} ${s.name}`}
                                className="absolute start-[8%] top-[7%] h-[75%] w-[84%] object-contain"
                            />
                        ) : (
                            <SignArt
                                sign={s}
                                drawing
                                className="block h-[62%] w-[62%] [&>svg]:h-full [&>svg]:w-full"
                            />
                        )}
                        <span className="absolute start-6 bottom-6 rounded-full bg-black px-4 py-2 font-mono text-[13px] text-yellow">
                            ISO 7010 · {s.code}
                        </span>
                        {items.length > 1 && (
                            <div
                                role="group"
                                aria-label={d.gallery}
                                className="absolute end-6 bottom-6 flex max-w-[55%] flex-wrap justify-end gap-2"
                            >
                                {items.map(
                                    (item, i) => {
                                        const isDrawing = item === 'drawing';
                                        const active = item === current;
                                        return (
                                            <button
                                                key={isDrawing ? 'drawing' : item}
                                                type="button"
                                                aria-label={
                                                    isDrawing
                                                        ? d.drawing
                                                        : `${d.photo} ${i + (items[0] === 'drawing' ? 0 : 1)}`
                                                }
                                                aria-pressed={active}
                                                onClick={() =>
                                                    setView(i)
                                                }
                                                className={`h-14 w-14 overflow-hidden rounded-[10px] border-2 bg-white p-1 ${active ? 'border-fg' : 'border-line opacity-70 hover:opacity-100'}`}
                                            >
                                                {isDrawing ? (
                                                    <SignArt
                                                        sign={s}
                                                        drawing
                                                        className="block h-full w-full [&>svg]:h-full [&>svg]:w-full"
                                                    />
                                                ) : (
                                                    <img
                                                        src={item}
                                                        alt=""
                                                        loading="lazy"
                                                        className="h-full w-full object-contain"
                                                    />
                                                )}
                                            </button>
                                        );
                                    },
                                )}
                            </div>
                        )}
                    </div>
                }
            />
            <Section>
                <div className="grid items-start gap-8 md:grid-cols-2 md:gap-16">
                    <div className="grid min-w-0 content-start gap-[22px]">
                        <form
                            onSubmit={submit}
                            className="grid items-end gap-4 rounded-[10px] border-2 border-fg p-6 sm:grid-cols-2"
                        >
                            <div className="grid gap-2">
                                <label htmlFor="c-size" className={label}>
                                    {d.size}
                                </label>
                                <select
                                    id="c-size"
                                    className="field-input"
                                    value={size}
                                    onChange={(e) => setSize(e.target.value)}
                                >
                                    {s.sizes.map((z) => (
                                        <option key={z}>{z}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="c-mat" className={label}>
                                    {d.material}
                                </label>
                                <select
                                    id="c-mat"
                                    className="field-input"
                                    value={mat}
                                    onChange={(e) => setMat(e.target.value)}
                                >
                                    {s.mats.map((m) => (
                                        <option key={m} value={m}>
                                            {material(m)}
                                        </option>
                                    ))}
                                </select>
                                <small className="min-h-[1.2em] text-[13px] text-dim">
                                    {mat ? material(mat, 'description') : ''}
                                </small>
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="c-qty" className={label}>
                                    {d.qty}
                                </label>
                                <div className="flex overflow-hidden rounded-[10px] border-2 border-line">
                                    <button
                                        type="button"
                                        aria-label="-"
                                        className="w-11 bg-surface2 text-lg font-bold"
                                        onClick={() =>
                                            setQty((q) => clampQty(q - 1))
                                        }
                                    >
                                        −
                                    </button>
                                    <input
                                        id="c-qty"
                                        type="number"
                                        min="1"
                                        max="9999"
                                        inputMode="numeric"
                                        value={qty}
                                        onChange={(e) =>
                                            setQty(e.target.value as any)
                                        }
                                        onBlur={() => setQty(clampQty(qty))}
                                        className="min-w-0 flex-1 [appearance:textfield] p-3 text-center focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                    <button
                                        type="button"
                                        aria-label="+"
                                        className="w-11 bg-surface2 text-lg font-bold"
                                        onClick={() =>
                                            setQty((q) => clampQty(q + 1))
                                        }
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="min-h-12 rounded-[10px] bg-orange px-6 font-display text-[15px] font-bold tracking-[.04em] text-black uppercase hover:bg-yellow rtl:font-arabic"
                            >
                                {__('common.add')}
                            </button>
                        </form>
                        <p className="text-sm text-dim">{d.custom}</p>
                    </div>
                    <div className="min-w-0">
                        <table className="w-full border-collapse text-[15px]">
                            <caption className="pb-2.5 text-start font-mono text-xs tracking-[.12em] text-dim uppercase rtl:font-arabic">
                                {d.details}
                            </caption>
                            <tbody>
                                {rows.map(([k, v]) => (
                                    <tr key={k}>
                                        <th className="w-[34%] border-t border-line py-3 pe-4 text-start align-top font-mono text-[13px] font-medium text-dim rtl:font-arabic">
                                            {k}
                                        </th>
                                        <td className="border-t border-line py-3 align-top whitespace-pre-line">
                                            {v}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </Section>
            <Section tone="paper">
                <SectionHead eyebrow={d.related} />
                <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5">
                    {related.map((r) => (
                        <ProductCard key={r.code} sign={r} withAdd={false} />
                    ))}
                </div>
            </Section>
            <CtaBand title={d.ctaTitle} btn={d.ctaBtn} />
        </>
    );
}
