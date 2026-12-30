
import { useEffect, useState } from 'react';
import { sized } from '@/Data/images';
import type { Project } from '@/types/site';

type ProjectPreviewProps = {
    project: Project | null;
    onClose: () => void;
};

export default function ProjectPreview({
    project,
    onClose,
}: ProjectPreviewProps) {
    const [activeImage, setActiveImage] = useState<number | null>(null);

    const images = project
        ? [
              ...(project.img
                  ? [{ url: project.img, alt: project.title }]
                  : []),
              ...(project.gallery ?? []),
          ].filter(
              (image, index, all) =>
                  all.findIndex((item) => item.url === image.url) === index,
          )
        : [];

    // Background scroll lock
    useEffect(() => {
        if (!project) {
            setActiveImage(null);
            return;
        }

        const scrollY = window.scrollY;
        const body = document.body;
        const html = document.documentElement;

        const previousStyles = {
            position: body.style.position,
            top: body.style.top,
            left: body.style.left,
            right: body.style.right,
            width: body.style.width,
            overflow: body.style.overflow,
            htmlOverflow: html.style.overflow,
        };

        body.style.position = 'fixed';
        body.style.top = `-${scrollY}px`;
        body.style.left = '0';
        body.style.right = '0';
        body.style.width = '100%';
        body.style.overflow = 'hidden';
        html.style.overflow = 'hidden';

        return () => {
            body.style.position = previousStyles.position;
            body.style.top = previousStyles.top;
            body.style.left = previousStyles.left;
            body.style.right = previousStyles.right;
            body.style.width = previousStyles.width;
            body.style.overflow = previousStyles.overflow;
            html.style.overflow = previousStyles.htmlOverflow;

            window.scrollTo(0, scrollY);
        };
    }, [project]);

    // Keyboard navigation: Escape closes the preview.
    useEffect(() => {
        if (!project) return;

        const handleKeys = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                if (activeImage !== null) {
                    setActiveImage(null);
                } else {
                    onClose();
                }
            }
        };

        window.addEventListener('keydown', handleKeys);
        return () => window.removeEventListener('keydown', handleKeys);
    }, [project, activeImage, onClose]);

    if (!project) return null;






//  useEffect(() => {
//         if (!project) return;

//         const handleKeys = (event: KeyboardEvent) => {
//             if (event.key === 'Escape') {
//                 if (activeImage !== null) {
//                     setActiveImage(null);
//                 } else {
//                     onClose();
//                 }
//             }

//             if (activeImage !== null && images.length > 1) {
//                 if (event.key === 'ArrowRight') {
//                     setActiveImage((current) =>
//                         current === null ? 0 : (current + 1) % images.length,
//                     );
//                 }

//                 if (event.key === 'ArrowLeft') {
//                     setActiveImage((current) =>
//                         current === null
//                             ? 0
//                             : (current - 1 + images.length) % images.length,
//                     );
//                 }
//             }
//         };

//         window.addEventListener('keydown', handleKeys);

//         return () => window.removeEventListener('keydown', handleKeys);
//     }, [project, activeImage, images.length, onClose]);

//     if (!project) return null;

//     const closeViewer = () => setActiveImage(null);

//     const previousImage = () => {
//         setActiveImage((current) =>
//             current === null
//                 ? 0
//                 : (current - 1 + images.length) % images.length,
//         );
//     };

//     const nextImage = () => {
//         setActiveImage((current) =>
//             current === null ? 0 : (current + 1) % images.length,
//         );
//     };

    return (
        <>
            {/* PROJECT PREVIEW */}
            <div
                className="
                    fixed inset-0 z-[60]
                    flex items-center justify-center
                    overflow-hidden
                    bg-[#16171c]/80
                    backdrop-blur-md
                    p-0
                    sm:p-3
                    md:p-5
                    xl:p-7
                "
                onMouseDown={(event) => {
                    if (event.target === event.currentTarget) onClose();
                }}
            >
                <section
                    role="dialog"
                    aria-modal="true"
                    aria-label={project.title}
                    className="
                        relative flex
                        h-[100dvh] w-full
                        min-h-0 min-w-0
                        flex-col
                        overflow-hidden
                        bg-[#fffdf9]
                        text-[#16171c]
                        shadow-2xl

                        sm:h-[96dvh]
                        sm:rounded-2xl

                        lg:h-[92dvh]
                        lg:max-h-[960px]
                        lg:max-w-[1500px]
                        lg:flex-row

                        xl:rounded-[28px]
                    "
                >
                    {/* INFORMATION PANEL */}
                    <aside
                        data-lenis-prevent
                        className="
                            relative z-10
                            flex shrink-0 flex-col
                            overflow-y-auto
                            overscroll-y-contain
                            touch-pan-y

                            max-h-[27dvh]
                            border-b border-black/10
                            bg-[#fffdf9]
                            px-5 py-3

                            sm:max-h-[27dvh]
                            sm:px-7 sm:py-4

                            md:max-h-[30dvh]
                            md:px-9

                            lg:max-h-none
                            lg:w-[320px]
                            lg:justify-between
                            lg:border-b-0
                            lg:border-r
                            lg:px-8 lg:py-8

                            xl:w-[370px]
                            xl:px-10 xl:py-10
                        "
                        style={{
                            WebkitOverflowScrolling: 'touch',
                            overscrollBehaviorY: 'contain',
                        }}
                    >
                        <div>
                            {/* BRAND + CLOSE */}
                            <div className="
                                mb-3 flex items-center justify-between
                                sm:mb-4
                                lg:mb-12
                                xl:mb-16
                            ">
                                <span className="
                                    text-[8px] font-bold uppercase
                                    tracking-[.18em]
                                    text-[#f29b20]
                                    sm:text-[10px]
                                ">
                                    Brandology / Selected work
                                </span>

                                <button
                                    type="button"
                                    onClick={onClose}
                                    aria-label="Close project"
                                    className="
                                        grid h-8 w-8 shrink-0
                                        place-items-center
                                        rounded-full
                                        border border-black/10
                                        text-lg transition
                                        hover:border-[#16171c]
                                        hover:bg-[#16171c]
                                        hover:text-white

                                        lg:hidden
                                    "
                                >
                                    ×
                                </button>
                            </div>

                            {/* CATEGORY */}
                            <div className="
                                mb-2 flex items-center gap-2
                                sm:mb-3
                                lg:mb-5
                            ">
                                <span className="h-[2px] w-6 bg-[#f99d1b]" />

                                <span className="
                                    text-[8px] font-bold uppercase
                                    tracking-[.2em]
                                    text-[#8b8985]
                                    sm:text-[10px]
                                ">
                                    {project.tag}
                                </span>
                            </div>

                            {/* TITLE */}
                            <h2 className="
                                max-w-[500px]
                                text-[clamp(1.7rem,5vw,4.5rem)]
                                font-semibold
                                leading-[.98]
                                tracking-[-.065em]
                            ">
                                {project.title}
                                <span className="text-[#f99d1b]">.</span>
                            </h2>

                            {/* DESKTOP DESCRIPTION */}
                            <div className="
                                hidden lg:block
                                my-8 h-px w-full bg-black/10
                            " />

                            <p className="
                                hidden lg:block
                                max-w-sm
                                text-[14px]
                                leading-7
                                text-[#77736e]
                            ">
                                {project.text}
                            </p>

                            {/* DESKTOP EXPERTISE */}
                            {project.cats.length > 0 && (
                                <div className="hidden lg:block mt-8">
                                    <p className="
                                        mb-3 text-[9px] font-bold uppercase
                                        tracking-[.2em]
                                        text-[#aaa49c]
                                    ">
                                        Expertise
                                    </p>

                                    <div className="flex flex-wrap gap-2">
                                        {project.cats.map((category) => (
                                            <span
                                                key={category}
                                                className="
                                                    rounded-full
                                                    border border-black/10
                                                    px-3 py-2
                                                    text-[10px] font-medium
                                                    text-[#5e5b57]
                                                "
                                            >
                                                {category}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* DESKTOP SIDEBAR FOOTER */}
                        <div className="hidden lg:flex items-end justify-between">
                            <div>
                                <p className="
                                    text-[10px] uppercase
                                    tracking-[.2em]
                                    text-[#aaa49c]
                                ">
                                    Discover the details
                                </p>

                                <p className="mt-2 text-xs text-[#77736e]">
                                    Explore the visual story
                                </p>
                            </div>

                            <span className="text-3xl font-light text-[#f99d1b]">
                                ↘
                            </span>
                        </div>
                    </aside>

                    {/* GALLERY PANEL */}
                    <main
                        data-lenis-prevent
                        data-lenis-prevent-wheel
                        data-lenis-prevent-touch
                        className="
                            relative flex-1
                            min-h-0 min-w-0 w-full
                            overflow-x-hidden overflow-y-auto
                            overscroll-y-contain
                            touch-pan-y
                            bg-[#f5f2ed]
                        "
                        style={{
                            WebkitOverflowScrolling: 'touch',
                            overscrollBehaviorY: 'contain',
                        }}
                    >
                        {/* STICKY HEADER */}
                        <header className="
                            sticky top-0 z-20
                            flex items-center justify-between
                            border-b border-black/[.06]
                            bg-[#f5f2ed]/95
                            px-4 py-3
                            backdrop-blur-xl

                            sm:px-7 sm:py-4
                            lg:px-8
                            xl:px-10
                        ">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <span className="
                                    h-2 w-2 rounded-full bg-[#f99d1b]
                                " />

                                <span className="
                                    text-[9px] font-semibold uppercase
                                    tracking-[.17em]
                                    text-[#77736e]
                                    sm:text-[10px]
                                    sm:tracking-[.2em]
                                ">
                                    Visual showcase
                                </span>
                            </div>

                            <div className="flex items-center gap-3 sm:gap-5">
                                <span className="
                                    text-[9px] tabular-nums
                                    text-[#99938c]
                                    sm:text-[10px]
                                ">
                                    {String(images.length).padStart(2, '0')} IMAGES
                                </span>

                                <button
                                    type="button"
                                    onClick={onClose}
                                    aria-label="Close project"
                                    className="
                                        hidden h-9 w-9
                                        place-items-center
                                        rounded-full
                                        border border-black/10
                                        text-xl transition
                                        hover:bg-[#16171c]
                                        hover:text-white
                                        lg:grid
                                    "
                                >
                                    ×
                                </button>
                            </div>
                        </header>

                        {/* MASONRY GALLERY */}
                        <div className="
                            px-3 py-4
                            sm:px-6 sm:py-6
                            lg:px-8 lg:py-8
                            xl:px-10
                        ">
                            {images.length > 0 ? (
                                <div className="
                                    columns-1
                                    gap-3

                                    sm:columns-2
                                    sm:gap-4

                                    lg:gap-5
                                ">
                                    {images.map((image, index) => (
                                        <div
                                            key={`${image.url}-${index}`}
                                            className={`
                                                group relative mb-3
                                                block w-full
                                                break-inside-avoid
                                                overflow-hidden
                                                bg-[#e9e4dc]
                                                sm:mb-4

                                                ${
                                                    index % 4 === 0
                                                        ? 'rounded-[4px_24px_4px_4px] sm:rounded-[4px_36px_4px_4px]'
                                                        : index % 4 === 1
                                                          ? 'rounded-[4px]'
                                                          : index % 4 === 2
                                                            ? 'rounded-[24px_4px_4px_4px] sm:rounded-[36px_4px_4px_4px]'
                                                            : 'rounded-[4px_4px_24px_4px] sm:rounded-[4px_4px_36px_4px]'
                                                }
                                            `}
                                        >
                                            <img
                                                src={sized(image.url, 1100, 1400)}
                                                alt={image.alt || project.title}
                                                loading="lazy"
                                                className="
                                                    block h-auto w-full
                                                    transition duration-700
                                                    ease-out
                                                    group-hover:scale-[1.025]
                                                "
                                            />

                                            <span className="
                                                pointer-events-none
                                                absolute inset-0
                                                flex items-end justify-between
                                                bg-gradient-to-t
                                                from-black/35
                                                via-transparent
                                                to-transparent
                                                p-3

                                                opacity-0
                                                transition duration-300
                                                group-hover:opacity-100
                                            ">
                                                <span className="
                                                    text-[9px] font-medium
                                                    tracking-[.15em]
                                                    text-white
                                                ">
                                                    BRANDology / {String(index + 1).padStart(2, '0')}
                                                </span>

                                                <span className="
                                                    grid h-8 w-8
                                                    place-items-center
                                                    rounded-full bg-white
                                                    text-lg text-[#16171c]
                                                ">
                                                    ↗
                                                </span>
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="
                                    grid min-h-64
                                    place-items-center
                                    text-sm text-[#99938c]
                                ">
                                    No gallery images available.
                                </div>
                            )}

                            {/* GALLERY FOOTER */}
                            <div className="
                                mt-7 flex flex-wrap
                                items-center justify-between
                                gap-3
                                border-t border-black/10
                                py-5
                                sm:mt-10
                            ">
                                <span className="
                                    text-[9px] uppercase
                                    tracking-[.15em]
                                    text-[#99938c]
                                    sm:text-[10px]
                                    sm:tracking-[.2em]
                                ">
                                    Brandology Creative Studio
                                </span>

                                <span className="
                                    text-[10px] font-medium
                                    text-[#f29b20]
                                    sm:text-xs
                                ">
                                    Made to make an impact.
                                </span>
                            </div>
                        </div>
                    </main>
                </section>
            </div>

            {/*
            ============================================================
            FULLSCREEN IMAGE VIEWER — DISABLED
            Kept here for future use. Images are no longer clickable.
            ============================================================

            {activeImage !== null && images[activeImage] && (
                <div className="fixed inset-0 z-[70]">
                    ... previous fullscreen image viewer ...
                </div>
            )}
            */}

  {/*
 {activeImage !== null && images[activeImage] && (
                <div
                    className="
                        fixed inset-0 z-[70]
                        flex flex-col
                        overflow-hidden
                        bg-[#111214]/[.98]
                        text-white
                    "
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeViewer();
                        }
                    }}
                >
                    {/* VIEWER HEADER */}
                    {/* <header className="
                        flex shrink-0 items-center
                        justify-between
                        gap-3
                        px-4 py-4
                        sm:px-8 sm:py-5
                    ">
                        <div className="min-w-0">
                            <p className="
                                truncate
                                text-[9px] uppercase
                                tracking-[.2em]
                                text-white/40
                                sm:text-[10px]
                            ">
                                {project.title}
                            </p>

                            <p className="mt-1 text-xs text-white/80">
                                Image {String(activeImage + 1).padStart(2, '0')}
                                {' / '}
                                {String(images.length).padStart(2, '0')}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={closeViewer}
                            aria-label="Close image viewer"
                            className="
                                grid h-10 w-10 shrink-0
                                place-items-center
                                rounded-full
                                border border-white/20
                                text-xl transition
                                hover:bg-white hover:text-black
                            "
                        >
                            ×
                        </button>
                    </header> */}

                    {/* MAIN IMAGE */}
                    {/* <div className="
                        relative flex min-h-0
                        flex-1 items-center justify-center
                        px-11 pb-4

                        sm:px-16 sm:pb-5
                    ">
                        {images.length > 1 && (
                            <button
                                type="button"
                                onClick={previousImage}
                                aria-label="Previous image"
                                className="
                                    absolute left-1 z-10
                                    grid h-9 w-9
                                    place-items-center
                                    rounded-full
                                    border border-white/20
                                    text-2xl transition
                                    hover:bg-white hover:text-black

                                    sm:left-7
                                    sm:h-11 sm:w-11
                                "
                            >
                                ‹
                            </button>
                        )}

                        <img
                            src={sized(images[activeImage].url, 2200, 2200)}
                            alt={images[activeImage].alt || project.title}
                            className="
                                max-h-full max-w-full
                                object-contain
                                select-none
                            "
                            draggable={false}
                        />

                        {images.length > 1 && (
                            <button
                                type="button"
                                onClick={nextImage}
                                aria-label="Next image"
                                className="
                                    absolute right-1 z-10
                                    grid h-9 w-9
                                    place-items-center
                                    rounded-full
                                    border border-white/20
                                    text-2xl transition
                                    hover:bg-white hover:text-black

                                    sm:right-7
                                    sm:h-11 sm:w-11
                                "
                            >
                                ›
                            </button>
                        )}
                    </div>

                    {/* THUMBNAIL NAVIGATION */}
                    {/* {images.length > 1 && (
                        <div className="
                            flex shrink-0
                            justify-start sm:justify-center
                            gap-2
                            overflow-x-auto
                            overscroll-x-contain
                            px-4 pb-4
                            sm:px-5 sm:pb-5
                        ">
                            {images.map((image, index) => (
                                <button
                                    type="button"
                                    key={`${image.url}-${index}`}
                                    onClick={() => setActiveImage(index)}
                                    className={`
                                        h-12 w-12 shrink-0
                                        overflow-hidden rounded-lg
                                        border-2 transition
                                        sm:h-14 sm:w-14

                                        ${
                                            activeImage === index
                                                ? 'border-[#f99d1b] opacity-100'
                                                : 'border-transparent opacity-40 hover:opacity-100'
                                        }
                                    `}
                                    aria-label={`Go to image ${index + 1}`}
                                >
                                    <img
                                        src={sized(image.url, 120, 120)}
                                        alt=""
                                        className="
                                            h-full w-full
                                            object-cover
                                        "
                                    />
                                </button>
                            ))}
                        </div>
                    )} */}
                {/* </div> */}
            {/* )} */}


        </>
    );
}
