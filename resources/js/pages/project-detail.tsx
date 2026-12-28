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
import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
/** /projects/{slug}. The case study parts show only when they were filled in. */
export default function ProjectDetailPage({
    project: p,
}: {
    project: ProjectDetail;
}) {
    const { __ } = useLang();
const [activeImage, setActiveImage] = useState<number | null>(null);

const closePreview = () => setActiveImage(null);

const showNext = () => {
    if (activeImage === null) return;
    setActiveImage((activeImage + 1) % p.gallery.length);
};

const showPrevious = () => {
    if (activeImage === null) return;
    setActiveImage(
        (activeImage - 1 + p.gallery.length) % p.gallery.length,
    );
};

useEffect(() => {
    if (activeImage === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') closePreview();
        if (e.key === 'ArrowRight') showNext();
        if (e.key === 'ArrowLeft') showPrevious();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
    };
}, [activeImage]);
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
                        className="aspect-[16/7]  w-full object-cover"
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
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {p.gallery.map((picture, index) => (
                <button
                    key={picture.url}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-xl text-left"
                    aria-label={`Preview image ${index + 1}`}
                >
                    <img
                        src={sized(picture.url, 900, 1200)}
                        alt={picture.alt}
                        loading="lazy"
                        className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-ink/0 transition-colors duration-300 group-hover:bg-ink/30">
                        <ZoomIn className="text-white opacity-0 transition-opacity group-hover:opacity-100" />
                    </span>
                </button>
            ))}
        </div>
    </Section>
)}

{activeImage !== null && (
    <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md"
        onClick={closePreview}
        role="dialog"
        aria-modal="true"
        aria-label="Image preview"
    >
        <button
            onClick={closePreview}
            className="absolute top-5 right-5 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
            aria-label="Close preview"
        >
            <X size={24} />
        </button>

        {p.gallery.length > 1 && (
            <>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        showPrevious();
                    }}
                    className="absolute left-4 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
                    aria-label="Previous image"
                >
                    <ChevronLeft size={26} />
                </button>

                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        showNext();
                    }}
                    className="absolute right-4 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
                    aria-label="Next image"
                >
                    <ChevronRight size={26} />
                </button>
            </>
        )}

        <div
            className="flex h-full w-full flex-col items-center justify-center gap-4"
            onClick={(e) => e.stopPropagation()}
        >
            <img
                src={sized(p.gallery[activeImage].url, 1800, 1800)}
                alt={p.gallery[activeImage].alt}
                className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
            />

            <span className="font-mono text-xs text-white/60">
                {activeImage + 1} / {p.gallery.length}
            </span>
        </div>
    </div>
)}


            <CtaBand
                title={__('projects.detail.ctaTitle')}
                btn={__('projects.detail.ctaBtn')}
            />
        </>
    );
}
