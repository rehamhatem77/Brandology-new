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
import { useProjects } from '@/lib/site/content';
import { sized } from '@/Data/images';
import { Link } from '@inertiajs/react';
import { useState } from 'react';
import ProjectPreview from '@/components/site/ProjectPreview';
import type { Project } from '@/types/site';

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


const projects = useProjects();

const [selectedProject, setSelectedProject] =
    useState<Project | null>(null);

const serviceKeywords: Record<string, string[]> = {
    social: ['social', 'digital marketing', 'marketing'],
    web: ['web', 'website', 'mobile app', 'development'],
    identity: ['branding', 'corporate identity', 'identity'],
    print: ['printing', 'packaging', 'print'],
    signs: ['safety signs', 'signage', 'signs'],
    photo: ['photography', 'photography & content', 'photo'],
};

const keywords = [
    s.id,
    s.title,
    s.category ?? '',
    ...(serviceKeywords[s.icon] ?? []),
]
    .map((value) => value.toLowerCase().trim())
    .filter(Boolean);

const relatedProjects = projects
    .filter((project) => {
        const categories = [project.tag, ...project.cats]
            .map((value) => value.toLowerCase().trim());

        return categories.some((category) =>
            keywords.some(
                (keyword) =>
                    category === keyword ||
                    category.includes(keyword),
            ),
        );
    })
    .slice(0, 3);

const projectsUrl = `/projects?category=${encodeURIComponent(s.id)}`;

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

  {relatedProjects.length > 0 && (
    <Section tone="paper">
        <div className="mb-8 flex flex-col gap-5 items-center sm:flex-row  sm:justify-between">
    <div className="min-w-0">
        <SectionHead
            eyebrow="Selected Work"
            title="Related Projects"
        />
    </div>

    <div className="shrink-0">
        <Button
            to={projectsUrl}
            variant="outline"
            arrow
        >
            Show More Projects
        </Button>
    </div>
</div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {relatedProjects.map((project, index) => (
                <Reveal key={project.id} delay={index * 0.08}>
                    <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="group block w-full text-left"
                    >
                        <div className="
                            relative aspect-[4/3]
                            overflow-hidden rounded-[10px]
                            bg-black/5
                        ">
                            {project.img && (
                                <img
                                    src={sized(project.img, 900, 700)}
                                    alt={project.title}
                                    loading="lazy"
                                    className="
                                        h-full w-full object-cover
                                        transition-transform duration-700
                                        group-hover:scale-105
                                    "
                                />
                            )}

                            <div className="
                                absolute inset-0
                                bg-gradient-to-t
                                from-black/65 via-transparent to-transparent
                                opacity-80
                            " />

                            <span className="
                                absolute bottom-4 left-4
                                rounded-full bg-[#fdca0f]
                                px-3 py-1.5
                                text-[10px] font-bold uppercase
                                tracking-wider text-[#16171c]
                            ">
                                {project.tag}
                            </span>

                            {/* Preview indicator */}
                            <div className="
                                absolute right-4 top-4
                                grid h-10 w-10 place-items-center
                                rounded-full bg-white/90
                                text-xl text-[#16171c]
                                opacity-0
                                transition-all duration-300
                                group-hover:opacity-100
                            ">
                                ↗
                            </div>
                        </div>

                        <div className="
                            flex items-center justify-between
                            gap-4 pt-4
                        ">
                            <h3 className="
                                font-display text-xl font-bold
                                transition-colors
                                group-hover:text-orange
                            ">
                                {project.title}
                            </h3>

                            <span className="
                                text-xl text-orange
                                transition-transform duration-300
                                group-hover:-translate-y-1
                                group-hover:translate-x-1
                            ">
                                ↗
                            </span>
                        </div>
                    </button>
                </Reveal>
            ))}
        </div>
    </Section>
)}

<ProjectPreview
    project={selectedProject}
    onClose={() => setSelectedProject(null)}
/>

            <CtaBand title={d.ctaTitle} btn={d.ctaBtn} />
        </>
    );
}
