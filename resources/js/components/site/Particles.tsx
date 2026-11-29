import { useEffect, useRef } from 'react';
import RingText from '@/components/site/RingText';
import { cx } from '@/components/site/ui';
import { LOGO_DOTS, LOGO_DOT_COLORS, LOGO_RING_CENTRE } from '@/Data/logo-dots';
import { whenReady } from '@/lib/site/reveals';

const ART = 1000;
/** Share of its box the collected mark fills. */
const FILL = 0.96;
/** How far every dot steps out from the middle, to widen the inside of the O. */
const OPEN = 55;
/** A touch of extra size so the widened ring stays as dense as the logo. */
const GROW = 1.04;
/** Radius of the empty circle inside the logo's O, measured around HOLE_Y. */
const HOLE = 211;
const HOLE_Y = 612;

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Fixed pseudo-random numbers, so every dot spreads the same way each time. */
const noise = (i: number, salt: number) => {
    const n = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return n - Math.floor(n);
};

/**
 * The logo's dots with a wider opening: each one moves straight out from the middle of the
 * hole by the same distance (so shape, tail, sizes and colours are kept), then everything
 * is fitted back into the 1000 x 1000 square.
 */
const MARK = (() => {
    const centreX = LOGO_RING_CENTRE.x;
    const wide = LOGO_DOTS.map(([x, y, r, colour]) => {
        const d = Math.hypot(x - centreX, y - HOLE_Y) || 1;
        const k = (d + OPEN) / d;
        return {
            x: centreX + (x - centreX) * k,
            y: HOLE_Y + (y - HOLE_Y) * k,
            r: r * GROW,
            colour,
        };
    });
    const left = Math.min(...wide.map((p) => p.x - p.r));
    const right = Math.max(...wide.map((p) => p.x + p.r));
    const top = Math.min(...wide.map((p) => p.y - p.r));
    const bottom = Math.max(...wide.map((p) => p.y + p.r));
    const side = Math.max(right - left, bottom - top);
    const ox = left - (side - (right - left)) / 2;
    const oy = top - (side - (bottom - top)) / 2;
    const k = ART / side;
    return {
        dots: wide.map((p) => ({
            x: (p.x - ox) * k,
            y: (p.y - oy) * k,
            r: p.r * k,
            colour: p.colour,
        })),
        /** centre and radius of the opening */
        hole: {
            x: (centreX - ox) * k,
            y: (HOLE_Y - oy) * k,
            r: (HOLE + OPEN - 8) * k,
        },
    };
})();

/** Each dot's own destination when spread: anywhere across the hero, leaning outwards from the O. */
const SPREAD = MARK.dots.map((p, i) => ({
    /** random place in the canvas, 0..1 */
    u: noise(i, 2),
    v: noise(i, 3),
    /** outward direction from the opening */
    dx: p.x - MARK.hole.x,
    dy: p.y - MARK.hole.y,
    push: 0.8 + noise(i, 1) * 1.6,
    /** dots leave and arrive slightly out of step */
    lag: noise(i, 4) * 0.4,
}));

const percent = (v: number) => `${((1 - FILL) / 2 + (FILL * v) / ART) * 100}%`;

/**
 * The hero mark: the dotted "O" of the logo with the turning brand line inside it.
 * The dots hold still. The only movement is spreading across the hero and collecting
 * again: on arrival, and as the page scrolls down and back up.
 *
 * Renders a canvas that covers the nearest positioned ancestor (the hero) and the box
 * the collected mark sits in, which takes `className`.
 */
export default function Particles({
    text,
    className,
}: {
    /** the line that turns inside the O */
    text: string;
    className?: string;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const boxRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const box = boxRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !box || !ctx) return;
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

        let width = 0;
        let height = 0;
        let frame = 0;
        let amount = still ? 0 : 1; // 0 collected, 1 fully spread
        let intro = still ? 0 : 1;
        let scrolled = 0;

        const draw = () => {
            // the ring text follows the same amount (see RingText)
            box.style.setProperty('--spread', amount.toFixed(3));
            ctx.clearRect(0, 0, width, height);
            // where the box sits inside the canvas
            const c = canvas.getBoundingClientRect();
            const b = box.getBoundingClientRect();
            const k = (b.width * FILL) / ART;
            const left = b.left - c.left + (b.width - ART * k) / 2;
            const top = b.top - c.top + (b.height - ART * k) / 2;
            const within = (v: number, r: number, max: number) =>
                Math.max(r, Math.min(max - r, v));
            // spread dots thin out slightly so the headline stays readable through them
            ctx.globalAlpha = 1 - 0.3 * amount;
            for (let colour = 0; colour < LOGO_DOT_COLORS.length; colour++) {
                ctx.beginPath();
                MARK.dots.forEach((p, i) => {
                    if (p.colour !== colour) return;
                    const s = SPREAD[i];
                    const t = clamp(amount * (1 + s.lag) - s.lag * 0.5);
                    const r = p.r * k;
                    const homeX = left + p.x * k;
                    const homeY = top + p.y * k;
                    let x = homeX;
                    let y = homeY;
                    if (t > 0) {
                        // mostly towards a random spot in the hero, partly straight outwards
                        const toX =
                            s.u * width * 0.66 +
                            (homeX + s.dx * s.push * k) * 0.34;
                        const toY =
                            s.v * height * 0.66 +
                            (homeY + s.dy * s.push * k) * 0.34;
                        x += (within(toX, r, width) - homeX) * t;
                        y += (within(toY, r, height) - homeY) * t;
                    }
                    ctx.moveTo(x + r, y);
                    ctx.arc(x, y, r, 0, Math.PI * 2);
                });
                ctx.fillStyle = LOGO_DOT_COLORS[colour];
                ctx.fill();
            }
        };

        // Eases towards the wanted amount, then stops drawing until something changes.
        const step = () => {
            const target = Math.max(intro, scrolled);
            amount += (target - amount) * (intro ? 0.065 : 0.11);
            if (Math.abs(target - amount) < 0.001) amount = target;
            draw();
            frame = amount === target ? 0 : requestAnimationFrame(step);
        };
        const run = () => {
            if (still) draw();
            else if (!frame) frame = requestAnimationFrame(step);
        };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            draw();
        };
        // Follows the page scroll: the mark spreads as you scroll down and collects on the way up.
        const onScroll = () => {
            scrolled = clamp(
                (window.scrollY - 10) / (window.innerHeight * 0.6),
            );
            run();
        };

        // the canvas follows the hero's size; the box moves when text or fonts reflow it
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        observer.observe(box);
        resize();

        let alive = true;
        if (!still) {
            onScroll();
            window.addEventListener('scroll', onScroll, { passive: true });
        }
        // collect once the preloader (or page transition) has gone; fonts may have moved the box
        void whenReady().then(() => {
            if (!alive) return;
            intro = 0;
            run();
        });

        return () => {
            alive = false;
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    return (
        <>
            <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
            />
            <div
                ref={boxRef}
                role="img"
                aria-label="Brandology"
                className={cx('relative', className)}
            >
                <RingText
                    text={text}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{
                        // centred on the opening in both reading directions
                        left: percent(MARK.hole.x),
                        top: percent(MARK.hole.y),
                        width: `${((FILL * MARK.hole.r * 2) / ART) * 96}%`,
                    }}
                />
            </div>
        </>
    );
}
