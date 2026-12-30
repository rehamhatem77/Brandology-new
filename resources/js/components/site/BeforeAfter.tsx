
import { useState } from 'react';
import { sized } from '@/Data/images';

type BeforeAfterProps = {
    before: { url: string; alt?: string };
    after: { url: string; alt?: string };
    title: string;
    index: number;
};

export default function BeforeAfter({
    before,
    after,
    title,
    index,
}: BeforeAfterProps) {
    const [position, setPosition] = useState(50);

    return (
        <article className="mb-6 overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="relative aspect-[2/1]  select-none overflow-hidden bg-[#e9e4dc]">

                {/* AFTER - Background image */}
                <img
                    src={sized(after.url, 1400, 1100)}
                    alt={after.alt || `${title} - After`}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover"
                />

                {/* BEFORE - Clipped image */}
                <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${position}%` }}
                >
                    <img
                        src={sized(before.url, 1400, 1100)}
                        alt={before.alt || `${title} - Before`}
                        draggable={false}
                        className="absolute inset-0 h-full w-full max-w-none object-cover"
                    />
                </div>

                {/* Labels */}
                <span className="absolute left-4 top-4 z-10 rounded-full bg-danger px-3 py-1.5 text-[10px] font-semibold tracking-[.15em] text-white backdrop-blur-md">
                    BEFORE
                </span>

                <span className="absolute right-4 top-4 z-10 rounded-full bg-[#f99d1b] px-3 py-1.5 text-[10px] font-semibold tracking-[.15em] text-[#16171c]">
                    AFTER
                </span>

                {/* Comparison divider */}
                <div
                    className="pointer-events-none absolute inset-y-0 z-20 w-px bg-white"
                    style={{ left: `${position}%` }}
                >
                    <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#f99d1b] text-[#16171c] shadow-lg">
                        <span className="text-xl font-medium">↔</span>
                    </div>
                </div>

                {/* Interactive slider */}
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={position}
                    onChange={(event) =>
                        setPosition(Number(event.target.value))
                    }
                    aria-label={`Compare before and after images ${index + 1}`}
                    className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
                />
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                    <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#aaa49c]">
                        Visual transformation
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#16171c]">
                        Comparison {String(index + 1).padStart(2, '0')}
                    </p>
                </div>

                <span className="text-[10px] text-[#99938c]">
                    Drag to explore ↔
                </span>
            </div>
        </article>
    );
}
