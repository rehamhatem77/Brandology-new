import { L, Reveal, Tag, ArrowLink } from '@/components/site/ui';
import Title from '@/components/site/Typography';
import ServiceIcon from '@/components/site/ServiceIcon';
import { sized } from '@/Data/images';
import { hasDrawing, signArt } from '@/Data/signs';
import { useSignMeta } from '@/lib/site/content';
import { useLang } from '@/lib/site/i18n';
import { useQuote } from '@/lib/site/quote';
import { tilt, untilt } from '@/lib/site/reveals';
import type { Post, Project, Service, Sign } from '@/types/site';

/** The size offered first in the catalogue. */
export const defaultSize = (sign: Pick<Sign, 'sizes'>) =>
    sign.sizes[1] ?? sign.sizes[0];

/** A sign's picture: the built-in drawing (trusted SVG from Data/signs.ts); an uploaded image only when the sign has no drawing. */
export function SignArt({
    sign,
    className,
    drawing = false,
}: {
    sign: Pick<Sign, 'code' | 'type' | 'sym' | 'image'>;
    className?: string;
    /** Always draw the built-in artwork, never the uploaded picture. */
    drawing?: boolean;
}) {
    if (sign.image && !drawing && !hasDrawing(sign)) {
        return (
            <span className={className}>
                <img
                    src={sign.image}
                    alt={sign.code}
                    loading="lazy"
                    className="h-full w-full object-contain"
                />
            </span>
        );
    }
    return (
        <span
            className={className}
            role="img"
            aria-label={sign.code}
            dangerouslySetInnerHTML={{ __html: signArt(sign) }}
        />
    );
}

/** Cards share one shape that flips its rounded corners on hover. */
export const MORPH =
    'rounded-[48px_14px_48px_14px] transition-[border-radius,transform,box-shadow,background-color,color] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] hover:rounded-[14px_48px_14px_48px]';

/** Compact service card (related services). */
export function PlateCard({ service, cta }: { service: Service; cta: string }) {
    return (
        <Reveal
            as="article"
            onPointerMove={tilt}
            onPointerLeave={untilt}
            className={`grid content-start gap-[18px] border-2 border-fg bg-surface p-8 hover:shadow-[8px_8px_0_rgb(var(--brd-fg))] rtl:hover:shadow-[-8px_8px_0_rgb(var(--brd-fg))] ${MORPH}`}
        >
            <ServiceIcon icon={service.icon} />
            <Tag color={service.color}>{service.title}</Tag>
            <Title level="card">{service.title}</Title>
            {service.summary && (
                <p className="text-[15px] text-dim">{service.summary}</p>
            )}
            <ArrowLink to={`/services/${service.id}`}>{cta}</ArrowLink>
        </Reveal>
    );
}

export function ProjectCard({
    project,
    dark,
    className,
    onPreview,
}: {
    project: Project;
    dark?: boolean;
    className?: string;
    onPreview: () => void;
}) {
    const { __ } = useLang();

    return (
        <Reveal className={className}>
            <button
                type="button"
                onClick={onPreview}
                data-cursor={__('ui.view')}
                aria-label={`${__('ui.view')} ${project.title}`}
                className="group grid w-full gap-3.5 text-start"
            >
                <div className="aspect-[4/3] overflow-hidden rounded-[48px_14px_48px_14px] bg-black transition-[border-radius] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:rounded-[14px_48px_14px_48px]">
                    {project.img && (
                        <img
                            src={sized(project.img, 800, 600)}
                            alt={project.title}
                            loading="lazy"
                            className="h-full w-full object-cover contrast-[1.05] saturate-[.75] transition duration-700 group-hover:scale-110 group-hover:saturate-100"
                        />
                    )}
                </div>

                <Tag service={project.cats[0]}>{project.tag}</Tag>

                <Title
                    level="item"
                    className="transition-colors group-hover:text-orange"
                >
                    {project.title}
                </Title>

                <p
                    className={
                        dark
                            ? 'text-[15px] text-grey-400'
                            : 'text-[15px] text-dim'
                    }
                >
                    {project.text}
                </p>
            </button>
        </Reveal>
    );
}

export function PostCard({ post, compact }: { post: Post; compact?: boolean }) {
    const { date } = useLang();
    return (
        <Reveal>
            <L
                to={`/blog/${post.id}`}
                onPointerMove={tilt}
                onPointerLeave={untilt}
                className={`group grid h-full overflow-hidden border border-line bg-surface no-underline hover:shadow-[0_20px_44px_rgba(22,23,28,.14)] ${MORPH.replace('48px', '36px')}`}
            >
                <div className="aspect-[16/10] overflow-hidden">
                    <img
                        src={sized(post.img, 800, 500)}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                </div>
                <div className="grid content-start gap-2.5 p-[22px]">
                    {!compact && <Tag color={post.color}>{post.category}</Tag>}
                    <time
                        dateTime={post.date}
                        className="font-mono text-xs text-dim rtl:font-arabic"
                    >
                        {date(post.date)}
                    </time>
                    <Title
                        level="item"
                        className="transition-colors group-hover:text-orange"
                    >
                        {post.title}
                    </Title>
                    {!compact && (
                        <p className="text-[15px] text-dim">{post.excerpt}</p>
                    )}
                </div>
            </L>
        </Reveal>
    );
}

export function ProductCard({
    sign,
    withAdd = true,
}: {
    sign: Sign;
    withAdd?: boolean;
}) {
    const { __ } = useLang();
    const { add, toast } = useQuote();
    const { materials } = useSignMeta();
    return (
        <article
            onPointerMove={tilt}
            onPointerLeave={untilt}
            className="group grid overflow-hidden rounded-[32px] border border-line bg-surface transition-[box-shadow,transform] duration-500 hover:shadow-[0_20px_44px_rgba(22,23,28,.14)]"
        >
            <L
                to={`/safety-signs/${sign.code}`}
                aria-label={sign.name}
                className="grid aspect-square place-items-center border-b border-line bg-surface2"
            >
                <SignArt
                    sign={sign}
                    className="block h-[58%] w-[58%] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3 [&>svg]:h-full [&>svg]:w-full"
                />
            </L>
            <div className="grid content-start gap-2 p-[18px]">
                <code className="font-mono text-xs text-dim">
                    ISO 7010 · {sign.code}
                </code>
                <Title level="item">
                    <L
                        to={`/safety-signs/${sign.code}`}
                        className="no-underline hover:text-orange"
                    >
                        {sign.name}
                    </L>
                </Title>
                {withAdd && (
                    <>
                        <span className="font-mono text-xs leading-relaxed text-dim rtl:font-arabic">
                            {sign.mats
                                .map(
                                    (m) =>
                                        materials.find((x) => x.id === m)
                                            ?.label ?? m,
                                )
                                .join(' / ')}
                            <br />
                            {sign.sizes[0]} – {sign.sizes.at(-1)}
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                add({
                                    kind: 'sign',
                                    id: sign.code,
                                    size: defaultSize(sign),
                                    material: sign.mats[0],
                                    qty: 1,
                                });
                                toast(`${__('common.added')}: ${sign.code}`);
                            }}
                            className="mt-1.5 min-h-11 rounded-full border-2 border-fg bg-surface font-display text-[13px] font-bold tracking-[.05em] uppercase transition-colors hover:bg-fg hover:text-surface rtl:font-arabic"
                        >
                            {__('common.add')}
                        </button>
                    </>
                )}
            </div>
        </article>
    );
}
