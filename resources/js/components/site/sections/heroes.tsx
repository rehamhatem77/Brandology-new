import Particles from '@/components/site/Particles';
import { Button, Eyebrow, Hl, PageHero } from '@/components/site/ui';
import { useLang } from '@/lib/site/i18n';
import type { SectionProps } from './types';

export function HomeHero({
    section: { content: c, settings: s },
}: SectionProps) {
    return (
        <section className="relative overflow-hidden bg-black text-white">
            <div className="container-site grid items-center gap-10 pt-32 pb-16 md:grid-cols-[1.15fr_.85fr] md:pt-36 md:pb-24">
                <div className="relative z-10">
                    <div data-hero-item="">
                        <Eyebrow>{c.eyebrow}</Eyebrow>
                    </div>
                    <h1
                        data-hero-title=""
                        className="mt-5 text-h1 font-black uppercase"
                    >
                        {c.h1a}
                        <Hl>{c.h1b}</Hl>
                        <br />
                        {c.h1c}
                    </h1>
                    <p data-hero-item="" className="lead mt-6 text-grey-400">
                        {c.lead}
                    </p>
                    <div
                        data-hero-item=""
                        className="mt-10 flex flex-wrap gap-3.5"
                    >
                        <Button to={s.cta1_url || '/projects'} arrow>
                            {c.cta1}
                        </Button>
                        <Button
                            to={s.cta2_url || '/safety-signs'}
                            variant="outlineDark"
                        >
                            {c.cta2}
                        </Button>
                    </div>
                </div>
                {/* the dots can scatter over the whole hero; the text sits above them */}
                <Particles
                    text={c.ring}
                    className="-order-1 aspect-square w-full max-w-[370px] justify-self-center md:-top-24 md:order-none md:-ms-[12%] md:w-[112%] md:max-w-[600px] md:justify-self-end"
                />
            </div>
        </section>
    );
}

/** Hero of every other page: breadcrumb, split headline, lead and a picture. */
export function PageHeroSection({
    section: { content: c, settings: s },
    page,
}: SectionProps) {
    const { __ } = useLang();
    const headline = c.h1a || c.h1b || c.h1c;
    return (
        <PageHero
            crumbs={[[__('nav.home'), '/'], [page.title]]}
            eyebrow={c.eyebrow}
            title={
                headline ? (
                    <>
                        {c.h1a}
                        <Hl>{c.h1b}</Hl>
                        {c.h1c}
                    </>
                ) : (
                    page.title
                )
            }
            lead={c.lead}
            actions={s.show_buttons ? undefined : null}
            photo={s.image}
        />
    );
}
