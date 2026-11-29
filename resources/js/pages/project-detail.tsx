import Title from '@/components/site/Typography';
import {
    CtaBand,
    Eyebrow,
    PageHero,
    Reveal,
    Section,
    SectionHead,
    Tag,
} from '@/components/site/ui';
import { sized } from '@/Data/images';
import { useLang } from '@/lib/site/i18n';
import type { ProjectDetail } from '@/types/site';

/** /projects/{slug}. The case study parts show only when they were filled in. */
export default function ProjectDetailPage({
    project: p,
}: {
    project: ProjectDetail;
}) {
    const { __ } = useLang();
    return (
        <>
            <PageHero
                crumbs={[
                    [__('nav.home'), '/'],
                    [__('nav.projects'), '/projects'],
                    [p.story.length ? __('projects.detail.crumb') : p.title],
                ]}
                tag={p.tag && <Tag color={p.color}>{p.tag}</Tag>}
                title={p.title}
                lead={p.lead || p.summary}
                actions={null}
                photo={p.image}
            >
                {p.facts.length > 0 && (
                    <div className="flex flex-wrap gap-8 border-t border-ink-2 pt-6">
                        {p.facts.map(({ label, value }) => (
                            <div key={label} className="grid gap-1">
                                <span className="font-mono text-xs tracking-[.1em] text-grey-400 uppercase rtl:font-arabic">
                                    {label}
                                </span>
                                {value}
                            </div>
                        ))}
                    </div>
                )}
            </PageHero>
            {p.cover && (
                <div data-parallax="">
                    <img
                        src={sized(p.cover, 1600, 700)}
                        alt=""
                        className="aspect-[16/7] w-full object-cover"
                    />
                </div>
            )}

            {p.story.length > 0 && (
                <Section>
                    <div className="grid gap-10 md:grid-cols-3">
                        {p.story.map(({ label, title, text }) => (
                            <Reveal
                                key={label}
                                className="grid content-start gap-3"
                            >
                                <Eyebrow>{label}</Eyebrow>
                                <Title level="card">{title}</Title>
                                <p className="text-dim">{text}</p>
                            </Reveal>
                        ))}
                    </div>
                </Section>
            )}

            {p.results.length > 0 && (
                <Section tone="dark">
                    <SectionHead
                        eyebrow={p.resultsLabel}
                        title={p.resultsTitle}
                    />
                    <Reveal className="grid gap-6 md:grid-cols-3">
                        {p.results.map(({ value, label }) => (
                            <div
                                key={label}
                                className="border-t-[3px] border-orange pt-5"
                            >
                                <b
                                    data-count=""
                                    className="block font-display text-[clamp(44px,5vw,64px)] leading-none font-black text-orange"
                                >
                                    {value}
                                </b>
                                <span className="text-grey-400">{label}</span>
                            </div>
                        ))}
                    </Reveal>
                </Section>
            )}

            {p.gallery.length > 0 && (
                <Section>
                    <div
                        className={`grid gap-4 ${p.gallery.length > 1 ? 'md:grid-cols-[2fr_1fr]' : ''}`}
                    >
                        <img
                            src={sized(p.gallery[0].url, 1000, 760)}
                            alt={p.gallery[0].alt}
                            loading="lazy"
                            className="h-full w-full rounded-[10px] object-cover"
                        />
                        {p.gallery.length > 1 && (
                            <div className="grid gap-4">
                                {p.gallery.slice(1).map((picture) => (
                                    <img
                                        key={picture.url}
                                        src={sized(picture.url, 600, 370)}
                                        alt={picture.alt}
                                        loading="lazy"
                                        className="h-full w-full rounded-[10px] object-cover"
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </Section>
            )}

            <CtaBand
                title={__('projects.detail.ctaTitle')}
                btn={__('projects.detail.ctaBtn')}
            />
        </>
    );
}
