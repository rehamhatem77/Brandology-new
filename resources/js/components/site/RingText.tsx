import { useEffect, useId, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useLang } from '@/lib/site/i18n';

/** Radius of the text path in the 200 x 200 drawing. */
const R = 82;
const LENGTH = 2 * Math.PI * R;
const SIZE = 13;

/** Fixed pseudo-random numbers, so every letter spreads the same way each time. */
const noise = (i: number, salt: number) => {
    const n = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return n - Math.floor(n);
};

/**
 * Splits the line into the pieces that can fly apart, in the order they sit on the circle.
 * Latin text splits into letters. Arabic letters must stay joined, so it splits into words,
 * listed back to front because it reads right to left.
 */
const split = (text: string, ar: boolean) =>
    ar
        ? `${text} `.split(/(\s+)/).filter(Boolean).reverse()
        : Array.from(`${text} `);

/** Where each piece sits (distance along the circle) and how it leaves when spread. */
function layout(units: string[], family: string) {
    const ctx = document.createElement('canvas').getContext('2d');
    if (ctx) ctx.font = `700 ${SIZE}px ${family}`;
    const widths = units.map((u) => ctx?.measureText(u).width || SIZE * 0.6);
    // stretch or squeeze the gaps so the line closes the circle exactly
    const scale = LENGTH / widths.reduce((a, b) => a + b, 0);
    let run = 0;
    return units.map((unit, i) => {
        const at = (run + widths[i] / 2) * scale;
        run += widths[i];
        const angle = (at / LENGTH) * Math.PI * 2 - Math.PI / 2;
        const far = 28 + noise(i, 1) * 95;
        return {
            unit,
            at,
            /** the piece's own point on the circle, used as its turning centre */
            px: 100 + Math.cos(angle) * R,
            py: 100 + Math.sin(angle) * R,
            dx: Math.cos(angle) * far + (noise(i, 2) - 0.5) * 70,
            dy: Math.sin(angle) * far + (noise(i, 3) - 0.5) * 70,
            turn: (noise(i, 4) - 0.5) * 300,
            lag: noise(i, 5) * 0.4,
        };
    });
}

/**
 * A line of text bent into a circle that turns slowly (anticlockwise in Arabic).
 * Its pieces scatter and gather with the hero's dots: an ancestor sets the CSS
 * variable --spread from 0 (together) to 1 (apart).
 */
export default function RingText({
    text,
    className,
    style,
}: {
    text: string;
    className?: string;
    style?: CSSProperties;
}) {
    const { ar } = useLang();
    const id = `ring-${useId().replace(/:/g, '')}`;
    const family = ar
        ? "'IBM Plex Sans Arabic', sans-serif"
        : "'Archivo', sans-serif";
    const units = useMemo(() => split(text, ar), [text, ar]);
    // measure again once the web fonts have arrived
    const [fonts, setFonts] = useState(false);
    useEffect(() => {
        void document.fonts?.ready.then(() => setFonts(true));
    }, []);
    const pieces = useMemo(
        () => layout(units, family),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [units, family, fonts],
    );

    return (
        <div className={className} style={style}>
            <svg
                viewBox="0 0 200 200"
                className={`brd-ring block h-auto w-full overflow-visible ${ar ? 'brd-ring-reverse' : ''}`}
            >
                <title>{text}</title>
                <defs>
                    <path
                        id={id}
                        d={`M100,100 m0,-${R} a${R},${R} 0 1,1 0,${R * 2} a${R},${R} 0 1,1 0,-${R * 2}`}
                    />
                </defs>
                <circle
                    className="brd-ring-guide"
                    cx="100"
                    cy="100"
                    r="68"
                    fill="none"
                    stroke="#f99d1b"
                    strokeDasharray="2 7"
                />
                <g
                    aria-hidden="true"
                    className="fill-white font-display font-bold rtl:font-arabic"
                    style={{ direction: 'ltr', fontSize: SIZE }}
                >
                    {pieces.map((p, i) =>
                        p.unit.trim() ? (
                            <g
                                key={i}
                                className="brd-ring-piece"
                                style={
                                    {
                                        '--x': p.dx,
                                        '--y': p.dy,
                                        '--turn': p.turn,
                                        '--lag': p.lag,
                                        transformOrigin: `${p.px}px ${p.py}px`,
                                    } as CSSProperties
                                }
                            >
                                <text>
                                    <textPath
                                        href={`#${id}`}
                                        startOffset={p.at}
                                        textAnchor="middle"
                                    >
                                        {p.unit}
                                    </textPath>
                                </text>
                            </g>
                        ) : null,
                    )}
                </g>
            </svg>
        </div>
    );
}
