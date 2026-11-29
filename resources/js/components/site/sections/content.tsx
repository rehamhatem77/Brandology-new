import ArticleBlock from '@/components/site/ArticleBlock';
import Title from '@/components/site/Typography';
import {
    CtaBand,
    Eyebrow,
    ImgFrame,
    Reveal,
    Section,
    SectionHead,
    Button,
    Tag,
} from '@/components/site/ui';
import { sized } from '@/Data/images';
import { useCollections } from '@/lib/site/content';
import type { Block } from '@/types/site';
import ClientNames from './client-names';
import type { SectionProps } from './types';

/** Picture beside a short story. */
export function Story({ section: { content: c, settings: s } }: SectionProps) {
    return (
        <Section>
            <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                {s.image && (
                    <Reveal>
                        <ImgFrame src={sized(s.image, 900, 680)} alt="" />
                    </Reveal>
                )}
                <Reveal className="grid gap-5">
                    <Eyebrow>{c.eyebrow}</Eyebrow>
                    <Title data-split="">{c.title}</Title>
                    <p className="lead whitespace-pre-line">{c.text}</p>
                </Reveal>
            </div>
        </Section>
    );
}

/** Dark cards: mission, vision, beliefs. */
export function Values({ section: { content: c } }: SectionProps) {
    return (
        <Section tone="dark">
            <SectionHead eyebrow={c.eyebrow} title={c.title} />
            <div className="grid gap-6 md:grid-cols-3">
                {c.items.map(({ tag, title, text }: any, i: number) => (
                    <Reveal
                        key={i}
                        data-tilt=""
                        className="grid content-start gap-3.5 rounded-[10px] border border-ink-2 bg-ink p-8"
                    >
                        {tag && <Tag color="yellow">{tag}</Tag>}
                        <Title level="card">{title}</Title>
                        <p className="text-grey-400">{text}</p>
                    </Reveal>
                ))}
            </div>
        </Section>
    );
}

export function Timeline({ section: { content: c } }: SectionProps) {
    return (
        <Section>
            <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
                <SectionHead
                    eyebrow={c.eyebrow}
                    title={c.title}
                    lead={c.lead}
                />
                <Reveal data-line="" className="ms-2 border-s-2 border-fg">
                    {c.items.map(({ year, title, text }: any, i: number) => (
                        <div
                            key={i}
                            className="relative grid gap-1.5 ps-8 pb-9"
                        >
                            <span className="absolute -start-[9px] top-1 h-4 w-4 rounded-full border-[3px] border-white bg-orange" />
                            <b className="font-mono text-sm font-medium text-orange">
                                {year}
                            </b>
                            <Title level="card">{title}</Title>
                            <p className="text-dim">{text}</p>
                        </div>
                    ))}
                </Reveal>
            </div>
        </Section>
    );
}

export function Team({ section: { content: c, settings: s } }: SectionProps) {
    return (
        <Section tone="paper">
            <SectionHead eyebrow={c.eyebrow} title={c.title} />
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                {c.items.map(({ role, sub }: any, i: number) => (
                    <Reveal key={i} className="group">
                        {s.images[i] && (
                            <img
                                src={sized(s.images[i], 400, 500)}
                                alt=""
                                loading="lazy"
                                className="aspect-[4/5] w-full rounded-[10px] object-cover grayscale transition group-hover:grayscale-0"
                            />
                        )}
                        <Title level="item" className="mt-3.5">
                            {role}
                        </Title>
                        <span className="font-mono text-[13px] text-dim rtl:font-arabic">
                            {sub}
                        </span>
                    </Reveal>
                ))}
            </div>
        </Section>
    );
}

/** Numbered steps of how we work. */
export function ProcessSteps({ content: c }: { content: Record<string, any> }) {
    return (
        <Section tone="dark">
            <SectionHead eyebrow={c.eyebrow} title={c.title} />
            <Reveal className="grid gap-y-6 sm:grid-cols-2 md:grid-cols-4">
                {c.steps.map(({ title, text }: any, i: number) => (
                    <div
                        key={i}
                        className="grid content-start gap-2.5 border-s-2 border-orange px-6 py-7"
                    >
                        <b className="font-mono text-[13px] font-medium text-orange">
                            {String(i + 1).padStart(2, '0')}
                        </b>
                        <Title level="card">{title}</Title>
                        <p className="text-[15px] text-grey-400">{text}</p>
                    </div>
                ))}
            </Reveal>
        </Section>
    );
}

export function Process({ section }: SectionProps) {
    return <ProcessSteps content={section.content} />;
}

/** Dark band with a message on one side and a picture on the other. */
export function PromoDark({
    section: { content: c, settings: s },
}: SectionProps) {
    return (
        <Section tone="dark">
            <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                <Reveal className="grid gap-5">
                    <Eyebrow>{c.eyebrow}</Eyebrow>
                    <Title data-split="">{c.title}</Title>
                    <p className="lead text-grey-400">{c.lead}</p>
                    {c.button && (
                        <Button
                            to={s.url || '/quote'}
                            arrow
                            className="justify-self-start"
                        >
                            {c.button}
                        </Button>
                    )}
                </Reveal>
                {s.image && (
                    <Reveal>
                        <ImgFrame
                            src={sized(s.image, 900, 680)}
                            badge={c.badge}
                        />
                    </Reveal>
                )}
            </div>
        </Section>
    );
}

export function ClientWall({ section: { content: c } }: SectionProps) {
    const { clientGroups = [] } = useCollections();
    return (
        <Section>
            <div className="grid gap-10">
                <ClientNames groups={clientGroups} rounded="rounded-[10px]" />
                {c.note && (
                    <p className="font-mono text-[13px] text-dim rtl:font-arabic">
                        {c.note}
                    </p>
                )}
            </div>
        </Section>
    );
}

export function TestimonialBlock({
    section: { content: c, settings: s },
}: SectionProps) {
    const { testimonials = [] } = useCollections();
    const item =
        testimonials.find((t) => t.id === Number(s.testimonial_id)) ??
        testimonials[0];
    if (!item) return null;
    return (
        <Section tone="dark">
            <div className="grid max-w-[900px] gap-6">
                <Eyebrow>{c.eyebrow}</Eyebrow>
                <blockquote className="font-display text-[clamp(22px,3vw,36px)] leading-snug font-extrabold rtl:font-arabic rtl:leading-relaxed">
                    “{item.quote}”
                </blockquote>
                <p className="font-mono text-sm text-grey-400 rtl:font-arabic">
                    {item.author}
                </p>
            </div>
        </Section>
    );
}

export function RichText({ section: { content: c } }: SectionProps) {
    return (
        <Section>
            <article className="mx-auto grid max-w-[720px] gap-[22px] text-lg leading-[1.75]">
                {(c.eyebrow || c.title) && (
                    <SectionHead eyebrow={c.eyebrow} title={c.title} />
                )}
                {(c.body as Block[]).map((block, i) => (
                    <ArticleBlock key={i} block={block} />
                ))}
            </article>
        </Section>
    );
}

export function Cta({ section: { content: c, settings: s } }: SectionProps) {
    return <CtaBand title={c.title} btn={c.button} to={s.url || '/quote'} />;
}
