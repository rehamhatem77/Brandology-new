import { ProcessSteps } from '@/components/site/sections/content';
import { useServices } from '@/lib/site/content';
import { PlateCard } from '@/components/site/Cards';
import {
    Button,
    Checks,
    CtaBand,
    Eyebrow,
    NotFound,
    PageHero,
    Reveal,
    Section,
    SectionHead,
    Tag,
} from '@/components/site/ui';
import { useLang } from '@/lib/site/i18n';
import { useQuote } from '@/lib/site/quote';

/** /services/{id}. The "how we work" steps are those of the Services page. */
export default function ServiceDetail({
    id,
    process,
}: {
    id: string;
    process: Record<string, any> | null;
}) {
    const { __ } = useLang();
    const { add, toast } = useQuote();
    const services = useServices();
    const s = services.find((x) => x.id === id);
    const d = __<Record<string, string>>('services.detail');
    if (!s) return <NotFound back="/services" />;

    // up to three services that follow this one, wrapping around
    const at = services.indexOf(s);
    const related = [1, 2, 3]
        .slice(0, services.length - 1)
        .map((n) => services[(at + n) % services.length]);
    const addSvc = () => {
        add({ kind: 'service', id: s.id, qty: 1 });
        toast(`${__('common.added')}: ${s.title}`);
    };

    return (
        <>
            <PageHero
                crumbs={[
                    [__('nav.home'), '/'],
                    [__('nav.services'), '/services'],
                    [s.title],
                ]}
                tag={<Tag color={s.color}>{s.category ?? s.title}</Tag>}
                title={s.title}
                lead={s.intro}
                photo={s.image}
                actions={
                    <>
                        <Button onClick={addSvc}>{d.addSvc}</Button>
                        {s.id === 'signs' && (
                            <Button
                                to="/safety-signs"
                                variant="outlineDark"
                                arrow
                            >
                                {d.catalogue}
                            </Button>
                        )}
                    </>
                }
            />

            <Section>
                <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
                    <Reveal className="grid gap-6">
                        <Eyebrow>{d.whatIn}</Eyebrow>
                        <Checks items={s.features} one />
                    </Reveal>
                    <Reveal
                        data-tilt=""
                        className="grid gap-5 rounded-[10px] bg-black p-9 text-white"
                    >
                        <Eyebrow>{d.deliver}</Eyebrow>
                        <ol className="grid gap-3.5">
                            {s.deliverables.map((x, i) => (
                                <li
                                    key={x}
                                    className="flex items-baseline gap-3.5 text-[17px]"
                                >
                                    <span className="font-mono text-[13px] text-orange">
                                        {String(i + 1).padStart(2, '0')}
                                    </span>
                                    {x}
                                </li>
                            ))}
                        </ol>
                    </Reveal>
                </div>
            </Section>

            {process && <ProcessSteps content={process} />}

            {s.faq.length > 0 && (
                <Section>
                    <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
                        <SectionHead eyebrow={d.faq} title={d.faq} />
                        <Reveal className="grid gap-3">
                            {s.faq.map((f) => (
                                <details
                                    key={f.q}
                                    className="group rounded-[10px] border-2 border-fg px-5"
                                >
                                    <summary className="flex cursor-pointer list-none justify-between gap-4 py-[18px] font-display text-[17px] font-bold rtl:font-arabic [&::-webkit-details-marker]:hidden">
                                        {f.q}
                                        <span className="text-2xl leading-none text-orange group-open:hidden">
                                            +
                                        </span>
                                        <span className="hidden text-2xl leading-none text-orange group-open:inline">
                                            −
                                        </span>
                                    </summary>
                                    <p className="pb-[18px] text-dim">{f.a}</p>
                                </details>
                            ))}
                        </Reveal>
                    </div>
                </Section>
            )}

            <Section tone="paper">
                <SectionHead eyebrow={d.related} />
                <div className="grid gap-6 md:grid-cols-3">
                    {related.map((r) => (
                        <PlateCard
                            key={r.id}
                            service={r}
                            cta={__('common.view')}
                        />
                    ))}
                </div>
            </Section>

            <CtaBand title={d.ctaTitle} btn={d.ctaBtn} />
        </>
    );
}
