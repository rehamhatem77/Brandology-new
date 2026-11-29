// Brandology motion engine (GSAP + ScrollTrigger).
// Works on plain DOM through data attributes, so the HTML site and the React site share it:
//   data-hero-title   hero heading: words rise in after the preloader
//   data-hero-item    hero parts: fade up in sequence after the title
//   data-reveal       fade up when scrolled into view (batched, staggered)
//   data-split        heading words rise when scrolled into view
//   data-count        number counts up when scrolled into view
//   data-parallax     image frame: clip reveal + scroll parallax
//   data-line         timeline: orange line draws with scroll
//   data-tilt         card: 3D tilt + glow following the pointer
//   data-magnetic     button: pulled toward the pointer
// Everything is skipped when the visitor prefers reduced motion.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () =>
    matchMedia('(hover: hover) and (pointer: fine)').matches;

export function splitWords(el: any) {
    if (!el.dataset.splitDone) {
        el.dataset.splitDone = '1';
        const walk = (node: any) => {
            [...node.childNodes].forEach((n) => {
                if (n.nodeType === 3 && n.textContent.trim()) {
                    const frag = document.createDocumentFragment();
                    n.textContent.split(/(\s+)/).forEach((part: any) => {
                        if (!part) return;
                        if (/^\s+$/.test(part))
                            return frag.append(document.createTextNode(part));
                        const outer = document.createElement('span'),
                            inner = document.createElement('span');
                        outer.className = 'sw';
                        inner.className = 'sw-i';
                        inner.textContent = part;
                        outer.append(inner);
                        frag.append(outer);
                    });
                    n.replaceWith(frag);
                } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
            });
        };
        walk(el);
    }
    return el.querySelectorAll('.sw-i');
}

function countUp(gsap: any, el: any) {
    const text = el.textContent.trim(),
        m = text.match(/\d+/);
    if (!m) return;
    const end = +m[0],
        pre = text.slice(0, m.index),
        post = text.slice(m.index + m[0].length);
    const obj = { v: end > 1900 ? end - 30 : 0 };
    el.textContent = pre + obj.v + post;
    gsap.to(obj, {
        v: end,
        duration: 1.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => {
            el.textContent = pre + Math.round(obj.v) + post;
        },
    });
}

/* Page animations. Returns a cleanup function (for route changes in the React app). */
export function initMotion({
    gsap,
    ScrollTrigger,
    root = document,
    ready = Promise.resolve(),
}: {
    gsap: any;
    ScrollTrigger: any;
    root?: Document | HTMLElement | null;
    ready?: Promise<unknown>;
}) {
    if (!root) return () => {};
    if (reduced()) return () => {};
    gsap.registerPlugin(ScrollTrigger);
    const off: Array<() => void> = [];
    const on = (el: any, type: any, fn: any) => {
        el.addEventListener(type, fn);
        off.push(() => el.removeEventListener(type, fn));
    };
    const $ = (sel: any) => [...root.querySelectorAll(sel)];

    const ctx = gsap.context(
        () => {
            // Hero intro: hidden now, played once the preloader is gone
            const titles = $('[data-hero-title]'),
                items = $('[data-hero-item]');
            const words = titles.flatMap((t) => [...splitWords(t)]);
            gsap.set(words, { yPercent: 115 });
            gsap.set(items, { autoAlpha: 0, y: 28 });
            void ready.then(() =>
                ctx.add(() => {
                    gsap.timeline({ defaults: { ease: 'power4.out' } })
                        .to(words, {
                            yPercent: 0,
                            duration: 1.1,
                            stagger: 0.055,
                        })
                        .to(
                            items,
                            {
                                autoAlpha: 1,
                                y: 0,
                                duration: 0.9,
                                stagger: 0.12,
                            },
                            '-=0.75',
                        );
                }),
            );

            // Fade-up reveals, batched so cards in a row stagger together
            const reveals = $('[data-reveal]').filter(
                (el) => !el.closest('[data-hero-item]'),
            );
            gsap.set(reveals, { autoAlpha: 0, y: 44 });
            ScrollTrigger.batch(reveals, {
                start: 'top 90%',
                once: true,
                onEnter: (batch: any) =>
                    gsap.to(batch, {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.95,
                        ease: 'power3.out',
                        stagger: 0.12,
                        overwrite: true,
                    }),
            });

            // Headings: words rise
            $('[data-split]').forEach((h) => {
                if (h.matches('[data-hero-title]')) return;
                gsap.from(splitWords(h), {
                    yPercent: 115,
                    duration: 1,
                    ease: 'power4.out',
                    stagger: 0.045,
                    scrollTrigger: { trigger: h, start: 'top 90%', once: true },
                });
            });

            // Numbers
            $('[data-count]').forEach((el) => countUp(gsap, el));

            // Image frames: clip reveal + parallax
            $('[data-parallax]').forEach((box) => {
                const img =
                    box.tagName === 'IMG' ? box : box.querySelector('img');
                gsap.fromTo(
                    box,
                    { clipPath: 'inset(10% 10% 10% 10%)' },
                    {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        duration: 1.3,
                        ease: 'power3.out',
                        scrollTrigger: {
                            trigger: box,
                            start: 'top 88%',
                            once: true,
                        },
                    },
                );
                if (img && img !== box)
                    gsap.fromTo(
                        img,
                        { scale: 1.18, yPercent: -5 },
                        {
                            scale: 1.06,
                            yPercent: 5,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: box,
                                start: 'top bottom',
                                end: 'bottom top',
                                scrub: true,
                            },
                        },
                    );
            });

            // Caution stripes slide with scroll
            $('.stripe').forEach((s) =>
                gsap.fromTo(
                    s,
                    { backgroundPosition: '0px 0px' },
                    {
                        backgroundPosition: '360px 0px',
                        ease: 'none',
                        scrollTrigger: {
                            trigger: s,
                            start: 'top bottom',
                            end: 'bottom top',
                            scrub: true,
                        },
                    },
                ),
            );

            // Timeline line draws
            $('[data-line]').forEach((el) => {
                const line = document.createElement('span');
                line.className = 'motion-line';
                el.style.position = 'relative';
                el.prepend(line);
                off.push(() => line.remove());
                gsap.fromTo(
                    line,
                    { scaleY: 0 },
                    {
                        scaleY: 1,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 75%',
                            end: 'bottom 55%',
                            scrub: true,
                        },
                    },
                );
            });

            // Hover: 3D tilt cards + glow
            if (finePointer()) {
                $('[data-tilt]').forEach((card) => {
                    gsap.set(card, { transformPerspective: 900 });
                    const rx = gsap.quickTo(card, 'rotationX', {
                        duration: 0.5,
                        ease: 'power3',
                    });
                    const ry = gsap.quickTo(card, 'rotationY', {
                        duration: 0.5,
                        ease: 'power3',
                    });
                    on(card, 'pointermove', (e: any) => {
                        const r = card.getBoundingClientRect(),
                            x = (e.clientX - r.left) / r.width,
                            y = (e.clientY - r.top) / r.height;
                        rx((0.5 - y) * 9);
                        ry((x - 0.5) * 11);
                        card.style.setProperty('--mx', `${x * 100}%`);
                        card.style.setProperty('--my', `${y * 100}%`);
                    });
                    on(card, 'pointerenter', () =>
                        gsap.to(card, {
                            y: -6,
                            duration: 0.4,
                            ease: 'power3.out',
                        }),
                    );
                    on(card, 'pointerleave', () => {
                        rx(0);
                        ry(0);
                        gsap.to(card, {
                            y: 0,
                            duration: 0.6,
                            ease: 'power3.out',
                        });
                    });
                });

                // Magnetic buttons
                $('[data-magnetic]').forEach((btn) => {
                    const mx = gsap.quickTo(btn, 'x', {
                            duration: 0.4,
                            ease: 'power3',
                        }),
                        my = gsap.quickTo(btn, 'y', {
                            duration: 0.4,
                            ease: 'power3',
                        });
                    on(btn, 'pointermove', (e: any) => {
                        const r = btn.getBoundingClientRect();
                        mx((e.clientX - r.left - r.width / 2) * 0.28);
                        my((e.clientY - r.top - r.height / 2) * 0.35);
                    });
                    on(btn, 'pointerleave', () =>
                        gsap.to(btn, {
                            x: 0,
                            y: 0,
                            duration: 0.8,
                            ease: 'elastic.out(1, 0.4)',
                        }),
                    );
                });
            }
        },
        root === document ? undefined : root,
    );

    const refresh = () => ScrollTrigger.refresh();
    if (document.readyState !== 'complete')
        addEventListener('load', refresh, { once: true });
    off.push(() => removeEventListener('load', refresh));

    return () => {
        off.forEach((fn) => fn());
        ctx.revert();
    };
}

/* Site-wide extras, created once: scroll progress bar + cursor follower. */
export function initGlobal({ gsap, ScrollTrigger }: any) {
    if (reduced() || document.querySelector('.motion-progress')) return;
    gsap.registerPlugin(ScrollTrigger);

    const bar = document.createElement('div');
    bar.className = 'motion-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.append(bar);
    gsap.to(bar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
            start: 0,
            end: 'max',
            scrub: 0.3,
            invalidateOnRefresh: true,
        },
    });

    if (!finePointer()) return;
    const dot = document.createElement('div'),
        ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(ring, dot);
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08 }),
        dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }),
        ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        gsap.to([dot, ring], {
            autoAlpha: 1,
            duration: 0.2,
            overwrite: 'auto',
        });
        dx(e.clientX);
        dy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
    });
    document.addEventListener('pointerover', (e) => {
        const hot = (e.target as Element).closest(
            'a, button, [data-tilt], select, label, summary',
        );
        gsap.to(ring, {
            scale: hot ? 1.9 : 1,
            backgroundColor: hot
                ? 'rgba(249,157,27,.12)'
                : 'rgba(249,157,27,0)',
            duration: 0.3,
        });
    });
    document.addEventListener('pointerleave', () =>
        gsap.to([dot, ring], { autoAlpha: 0, duration: 0.2 }),
    );
}
