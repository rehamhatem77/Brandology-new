import { PostCard, ProjectCard } from '@/components/site/Cards';
import { AboutIntro, ServiceFan, Straps } from '@/components/site/HomeSections';
import Title from '@/components/site/Typography';
import {
    ArrowLink,
    Button,
    Eyebrow,
    ImgFrame,
    Reveal,
    Section,
    SectionHead,
} from '@/components/site/ui';
import { sized } from '@/Data/images';
import { useCollections, usePosts, useProjects } from '@/lib/site/content';
import ClientNames from './client-names';
import type { SectionProps } from './types';

const SECTOR_ICONS = [
    <path key="o" d="M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12Z" />,
    <path key="f" d="M4 21V9l8-6 8 6v12M9 21v-6h6v6" />,
    <path key="m" d="M12 3v14M5 12a7 7 0 0 0 14 0M3 21c3-2 6-2 9 0s6 2 9 0" />,
    <g key="r">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </g>,
];

export function Stats({ section: { content: c } }: SectionProps) {
    const count = c.items.length;
    return (
        <div className="bg-black pb-10">
            <div className="container-site">
                <div className="grid grid-cols-2 overflow-hidden rounded-[28px] border border-ink-2 bg-ink md:grid-cols-4">
                    {c.items.map(({ value, label }: any, i: number) => (
                        <div
                            key={i}
                            className={`grid gap-1 border-ink-2 px-6 py-[22px] ${i % 4 < 3 && i < count - 1 ? 'md:border-e' : ''} ${i % 2 === 0 ? 'border-e md:border-e' : ''} ${i < count - 2 ? 'border-b md:border-b-0' : ''}`}
                        >
                            <b
                                data-count=""
                                className="font-display text-[34px] font-extrabold text-orange tabular-nums"
                            >
                                {value}
                            </b>
                            <span className="font-mono text-xs tracking-[.1em] text-grey-400 uppercase rtl:font-arabic">
                                {label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function StrapsSection({ section: { content: c } }: SectionProps) {
    return <Straps top={c.top} bottom={c.bottom} />;
}

export function AboutIntroSection({
    section: { content: c, settings: s },
}: SectionProps) {
    return (
        <AboutIntro
            content={c as Parameters<typeof AboutIntro>[0]['content']}
            images={s.images}
            ctaUrl={s.cta_url || '/about'}
            cta2Url={s.cta2_url || '/services'}
        />
    );
}

export function ServiceFanSection({ section: { content: c } }: SectionProps) {
    return <ServiceFan eyebrow={c.eyebrow} title={c.title} lead={c.lead} />;
}

export function FeaturedProjects({
    section: { content: c, settings: s },
}: SectionProps) {
    const projects = useProjects();
    return (
        <Section tone="paper">
            <SectionHead
                eyebrow={c.eyebrow}
                title={c.title}
                action={
                    c.button && (
                        <Button to="/projects" variant="outline" arrow>
                            {c.button}
                        </Button>
                    )
                }
            />
            <div className="grid gap-6 md:grid-cols-3">
                {projects.slice(0, s.limit || 3).map((project) => (
                    <ProjectCard key={project.id} project={project} />
                ))}
            </div>
        </Section>
    );
}

export function SafetyShowcase({
    section: { content: c, settings: s },
}: SectionProps) {
    return (
        <Section tone="dark">
            <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                <Reveal className="grid gap-5">
                    <Eyebrow>{c.eyebrow}</Eyebrow>
                    <Title data-split="">{c.title}</Title>
                    <p className="lead text-grey-400">{c.lead}</p>
                    <div className="mt-2 flex flex-wrap gap-2.5">
                        {c.materials.map((m: string) => (
                            <span
                                key={m}
                                className="rounded-full border border-grey-600 px-4 py-2 font-mono text-[13px] rtl:font-arabic"
                            >
                                {m}
                            </span>
                        ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3.5">
                        <Button to={s.button1_url || '/safety-signs'} arrow>
                            {c.button1}
                        </Button>
                        <Button
                            to={s.button2_url || '/quote'}
                            variant="outlineDark"
                        >
                            {c.button2}
                        </Button>
                    </div>
                </Reveal>
                <Reveal>
                    <ImgFrame src={sized(s.image, 900, 680)} badge={c.badge} />
                </Reveal>
            </div>
            <div className="mt-[72px] grid grid-cols-2 gap-4 md:grid-cols-4">
                {c.sectors.map(({ title, text }: any, i: number) => (
                    <Reveal
                        key={title}
                        data-tilt=""
                        className="grid gap-3 rounded-[28px] border border-ink-2 bg-ink p-6 transition-colors duration-500 hover:border-orange"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-9 w-9 text-yellow"
                        >
                            {SECTOR_ICONS[i % SECTOR_ICONS.length]}
                        </svg>
                        <Title level="item">{title}</Title>
                        <p className="text-sm text-grey-400">{text}</p>
                    </Reveal>
                ))}
            </div>
        </Section>
    );
}

export function ClientsPreview({
    section: { content: c, settings: s },
}: SectionProps) {
    const { clientGroups = [] } = useCollections();
    return (
        <Section>
            <SectionHead eyebrow={c.eyebrow} title={c.title} />
            <ClientNames
                groups={clientGroups.slice(0, s.limit || 3)}
                rounded="rounded-[16px]"
            />
            {c.link && (
                <div className="mt-10">
                    <ArrowLink to="/clients">{c.link}</ArrowLink>
                </div>
            )}
        </Section>
    );
}

export function Reasons({ section: { content: c } }: SectionProps) {
    return (
        <Section tone="paper">
            <SectionHead eyebrow={c.eyebrow} title={c.title} />
            <Reveal className="grid gap-6 border-t-2 border-fg sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
                {c.items.map(({ tag, title, text }: any, i: number) => (
                    <div
                        key={i}
                        className="grid content-start gap-2.5 pe-6 pt-8"
                    >
                        <b className="font-mono text-[13px] font-medium text-orange rtl:font-arabic">
                            {tag}
                        </b>
                        <Title level="card">{title}</Title>
                        <p className="text-[15px] text-dim">{text}</p>
                    </div>
                ))}
            </Reveal>
        </Section>
    );
}

export function LatestPosts({
    section: { content: c, settings: s },
}: SectionProps) {
    const posts = usePosts();
    return (
        <Section>
            <SectionHead
                eyebrow={c.eyebrow}
                title={c.title}
                action={
                    c.button && (
                        <Button to="/blog" variant="outline" arrow>
                            {c.button}
                        </Button>
                    )
                }
            />
            <div className="grid gap-6 md:grid-cols-3">
                {posts.slice(0, s.limit || 3).map((post) => (
                    <PostCard key={post.id} post={post} compact />
                ))}
            </div>
        </Section>
    );
}
