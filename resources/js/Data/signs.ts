/*
 * The built-in sign drawings. Which sign uses which drawing, its colour family,
 * names and sizes are in the database (dashboard > Safety signs).
 *
 * Every sign type has a frame (SIGN_ART) and every sign picks one symbol (SIGN_SYM).
 * Symbols added after the first ISO set use `currentColor`, so the frame decides
 * whether they are drawn black (on yellow / white) or white (on dark colours).
 */
const INK = '#16171c';
const WHITE = '#ffffff';

/** A rounded plate with the symbol in `ink`. */
const plateOf =
    (bg: string, ink: string, extra = '') =>
    (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><rect x="4" y="4" width="92" height="92" rx="10" fill="${bg}"/>${extra}<g color="${ink}">${s}</g></svg>`;

/** A plate with a coloured header band and a word on it (Danger, Notice, ...). */
const bannerOf =
    (band: string, word: string, wordInk = WHITE, bodyInk = INK, bodyBg = WHITE) =>
    (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><rect x="4" y="4" width="92" height="92" rx="8" fill="${bodyBg}" stroke="${INK}" stroke-width="3"/><path d="M4 12a8 8 0 0 1 8-8h76a8 8 0 0 1 8 8v22H4Z" fill="${band}"/><text x="50" y="27" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="800" fill="${wordInk}">${word}</text><g color="${bodyInk}" transform="translate(0 14) scale(.86 .78) translate(8 10)">${s}</g></svg>`;

/** Yellow plate with a black/yellow hazard stripe border. */
const stripedOf = () => (s: any) =>
    `<svg viewBox="0 0 100 100" role="img"><defs><pattern id="hz" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" fill="${INK}"/><rect x="6" width="6" height="12" fill="#fdca0f"/></pattern></defs><rect x="3" y="3" width="94" height="94" rx="8" fill="url(#hz)"/><rect x="14" y="14" width="72" height="72" rx="4" fill="#fdca0f"/><g color="${INK}" transform="translate(50 50) scale(.62) translate(-50 -50)">${s}</g></svg>`;

export const SIGN_ART: Record<string, any> = {
    // ISO 7010 families
    warning: (s: any) =>
        `<svg viewBox="0 0 100 90" role="img"><path d="M50 4 96 86H4Z" fill="#fdca0f" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><g color="${INK}">${s}</g></svg>`,
    prohibition: (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><circle cx="50" cy="50" r="44" fill="#fff" stroke="#c0362c" stroke-width="10"/><g color="${INK}">${s}</g><path d="M19 19 81 81" stroke="#c0362c" stroke-width="10"/></svg>`,
    mandatory: (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><circle cx="50" cy="50" r="46" fill="#1d5fb4"/><g color="${WHITE}">${s}</g></svg>`,
    emergency: plateOf('#13804f', WHITE),
    fire: plateOf('#c0362c', WHITE),
    'first-aid': plateOf('#13804f', WHITE),

    // Other sign families
    danger: bannerOf('#c0362c', 'DANGER'),
    machinery: (s: any) =>
        `<svg viewBox="0 0 100 90" role="img"><path d="M50 4 96 86H4Z" fill="#fdca0f" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><g color="${INK}" transform="translate(50 56) scale(.62) translate(-50 -50)">${s}</g></svg>`,
    'safety-alert': bannerOf('#fdca0f', 'ALERT', INK),
    notice: bannerOf('#1d5fb4', 'NOTICE'),
    'traffic-parking': plateOf('#1d5fb4', WHITE),
    facilities: plateOf('#1d5fb4', WHITE),
    vehicle: stripedOf(),
    'floor-marking': stripedOf(),
    security: plateOf('#243b53', WHITE),
    'dangerous-goods': (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><path d="M50 3 97 50 50 97 3 50Z" fill="#f28c1b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><g color="${INK}" transform="translate(50 50) scale(.62) translate(-50 -50)">${s}</g></svg>`,
    mining: plateOf('#e8710a', INK),
    'infection-control': plateOf('#0e8f96', WHITE),
    'multi-message': (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><rect x="4" y="4" width="92" height="92" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="4" y="4" width="92" height="22" rx="8" fill="#c0362c"/><rect x="4" y="22" width="92" height="4" fill="#c0362c"/><rect x="4" y="26" width="92" height="22" fill="#1d5fb4"/><rect x="4" y="48" width="92" height="22" fill="#13804f"/><g color="${WHITE}" transform="translate(50 82) scale(.3) translate(-50 -50)">${s}</g><rect x="14" y="11" width="46" height="5" rx="2" fill="#fff"/><rect x="14" y="33" width="58" height="5" rx="2" fill="#fff"/><rect x="14" y="55" width="40" height="5" rx="2" fill="#fff"/></svg>`,
    'sign-stands': plateOf('#5b6470', WHITE),
    custom: plateOf('#6b4fa0', WHITE),
    'quality-assurance': (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><circle cx="50" cy="50" r="46" fill="#13804f"/><circle cx="50" cy="50" r="38" fill="none" stroke="#fff" stroke-width="3"/><g color="${WHITE}" transform="translate(50 50) scale(.8) translate(-50 -50)">${s}</g></svg>`,
    flood: plateOf('#0b6fb8', WHITE),
    warehouse: plateOf('#fdca0f', INK),
};

export const SIGN_SYM: Record<string, any> = {
    // First ISO 7010 set (colours are part of the drawing)
    excl: '<rect x="45" y="30" width="10" height="32" rx="3" fill="#16171c"/><circle cx="50" cy="72" r="6" fill="#16171c"/>',
    bolt: '<path d="M54 26 36 58h14l-6 22 20-34H50Z" fill="#16171c"/>',
    flame: '<path d="M50 28c8 12 16 18 16 30a16 16 0 0 1-32 0c0-8 6-12 8-20 2 6 6 8 8 10 2-6 0-12 0-20Z" fill="#16171c"/>',
    toxic: '<circle cx="50" cy="52" r="12" fill="#16171c"/><path d="M34 74 66 40M34 40l32 34" stroke="#16171c" stroke-width="6"/>',
    smoke: '<rect x="24" y="46" width="44" height="10" fill="#16171c"/><path d="M72 46v10M76 40c0-6 4-6 4-12" stroke="#16171c" stroke-width="4" fill="none"/>',
    phone: '<rect x="38" y="24" width="24" height="44" rx="4" fill="#16171c"/>',
    helmet: '<path d="M26 60a24 22 0 0 1 48 0Z" fill="#fff"/><rect x="22" y="60" width="56" height="8" rx="3" fill="#fff"/>',
    goggles:
        '<rect x="22" y="42" width="56" height="18" rx="9" fill="#fff"/><circle cx="37" cy="51" r="6" fill="#1d5fb4"/><circle cx="63" cy="51" r="6" fill="#1d5fb4"/>',
    vest: '<path d="M36 26h8l6 10 6-10h8l8 16-6 4v28H34V46l-6-4Z" fill="#fff"/>',
    exit: '<circle cx="40" cy="28" r="7" fill="#fff"/><path d="M36 38 30 58l10 2 4-10 8 8-4 18h8l4-22-10-10 2-6 8 8h10v-6h-8l-10-10Z" fill="#fff"/><rect x="66" y="22" width="20" height="56" fill="none" stroke="#fff" stroke-width="5"/>',
    muster: '<circle cx="35" cy="40" r="7" fill="#fff"/><circle cx="65" cy="40" r="7" fill="#fff"/><circle cx="50" cy="30" r="7" fill="#fff"/><path d="M26 74V56h18v18M56 74V56h18v18M41 64V44h18v20" fill="#fff"/>',
    firstaid:
        '<path d="M42 22h16v20h20v16H58v20H42V58H22V42h20Z" fill="#fff"/>',
    ext: '<rect x="40" y="36" width="20" height="44" rx="6" fill="#fff"/><path d="M50 22v14M50 26h14l4 8" stroke="#fff" stroke-width="5" fill="none"/>',
    hose: '<circle cx="50" cy="52" r="24" fill="none" stroke="#fff" stroke-width="7"/><circle cx="50" cy="52" r="8" fill="#fff"/>',
    alarm: '<rect x="30" y="30" width="40" height="40" rx="4" fill="#fff"/><circle cx="50" cy="50" r="9" fill="#c0362c"/>',

    // People and vehicles
    walk: '<circle cx="52" cy="24" r="7" fill="currentColor"/><path d="M52 34v22M52 40l-13 11M52 40l13 11M52 56l-11 22M52 56l11 22" stroke="currentColor" stroke-width="6" stroke-linecap="round" fill="none"/>',
    male: '<circle cx="50" cy="24" r="8" fill="currentColor"/><rect x="38" y="36" width="24" height="26" rx="4" fill="currentColor"/><rect x="40" y="64" width="8" height="18" fill="currentColor"/><rect x="52" y="64" width="8" height="18" fill="currentColor"/>',
    female:
        '<circle cx="50" cy="24" r="8" fill="currentColor"/><path d="M50 36 70 66H30Z" fill="currentColor"/><rect x="42" y="66" width="6" height="16" fill="currentColor"/><rect x="52" y="66" width="6" height="16" fill="currentColor"/>',
    car: '<path d="M20 60V50l9-16h42l9 16v10Z" fill="currentColor"/><circle cx="33" cy="64" r="8" fill="currentColor"/><circle cx="67" cy="64" r="8" fill="currentColor"/>',
    truck: '<rect x="14" y="32" width="44" height="30" fill="currentColor"/><path d="M60 42h16l10 12v8H60Z" fill="currentColor"/><circle cx="32" cy="66" r="8" fill="currentColor"/><circle cx="72" cy="66" r="8" fill="currentColor"/>',
    forklift:
        '<rect x="26" y="20" width="6" height="52" fill="currentColor"/><path d="M32 66h-14" stroke="currentColor" stroke-width="5"/><path d="M38 40h26l6 14v10H38Z" fill="currentColor"/><path d="M46 40l6-12h10" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="46" cy="70" r="7" fill="currentColor"/><circle cx="66" cy="70" r="7" fill="currentColor"/>',
    cone: '<path d="M50 20 66 68H34Z" fill="currentColor"/><rect x="26" y="68" width="48" height="10" rx="2" fill="currentColor"/>',
    arrow: '<path d="M20 44h38V30l24 20-24 20V56H20Z" fill="currentColor"/>',
    'exit-r':
        '<g transform="translate(100 0) scale(-1 1)"><circle cx="40" cy="28" r="7" fill="#fff"/><path d="M36 38 30 58l10 2 4-10 8 8-4 18h8l4-22-10-10 2-6 8 8h10v-6h-8l-10-10Z" fill="#fff"/><rect x="66" y="22" width="20" height="56" fill="none" stroke="#fff" stroke-width="5"/></g>',
    stop: '<text x="50" y="60" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="800" fill="currentColor">STOP</text>',
    parkp: '<text x="50" y="72" text-anchor="middle" font-family="Arial,sans-serif" font-size="64" font-weight="800" fill="currentColor">P</text>',
    speed: '<circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="6"/><text x="50" y="58" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="800" fill="currentColor">km/h</text>',
    wc: '<text x="50" y="66" text-anchor="middle" font-family="Arial,sans-serif" font-size="44" font-weight="800" fill="currentColor">WC</text>',

    // Places, hygiene and food
    building:
        '<rect x="28" y="24" width="44" height="54" fill="currentColor"/><g fill="#7f8a96"><rect x="35" y="32" width="8" height="8"/><rect x="57" y="32" width="8" height="8"/><rect x="35" y="48" width="8" height="8"/><rect x="57" y="48" width="8" height="8"/></g><rect x="44" y="64" width="12" height="14" fill="#7f8a96"/>',
    hat: '<path d="M28 60a22 22 0 0 1 44 0Z" fill="currentColor"/><path d="M22 60h66v8H22Z" fill="currentColor"/><rect x="46" y="30" width="8" height="12" rx="2" fill="#7f8a96"/>',
    kitchen:
        '<path d="M34 22v22a6 6 0 0 0 12 0V22M40 22v56" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M62 22c-8 6-8 24 0 28V78" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/>',
    drop: '<path d="M50 22c10 14 18 24 18 36a18 18 0 0 1-36 0c0-12 8-22 18-36Z" fill="currentColor"/>',
    wave: '<path d="M16 42q8-10 17 0t17 0 17 0 17 0M16 60q8-10 17 0t17 0 17 0 17 0" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round"/>',
    hands:
        '<path d="M30 36h26a8 8 0 0 1 8 8v4" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M64 56c4 6 6 10 6 14a6 6 0 0 1-12 0c0-4 2-8 6-14Z" fill="currentColor"/><rect x="24" y="30" width="10" height="12" rx="2" fill="currentColor"/><path d="M26 76h20" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
    mask: '<rect x="30" y="38" width="40" height="28" rx="8" fill="currentColor"/><path d="M38 46h24M38 52h24M38 58h24" stroke="#7f8a96" stroke-width="3"/><path d="M30 44q-14 4-14 14M70 44q14 4 14 14" stroke="currentColor" stroke-width="4" fill="none"/>',
    distance:
        '<circle cx="24" cy="36" r="7" fill="currentColor"/><circle cx="76" cy="36" r="7" fill="currentColor"/><path d="M24 48v14M76 48v14M30 66h40M30 66l8-6M30 66l8 6M70 66l-8-6M70 66l-8 6" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/>',
    feet: '<ellipse cx="38" cy="38" rx="10" ry="16" fill="currentColor"/><ellipse cx="62" cy="62" rx="10" ry="16" fill="currentColor"/>',
    home: '<path d="M18 50 50 22l32 28h-8v28H26V50Z" fill="currentColor"/><rect x="44" y="58" width="12" height="20" fill="#7f8a96"/>',
    cig: '<rect x="20" y="54" width="46" height="10" fill="currentColor"/><rect x="66" y="54" width="10" height="10" fill="#f28c1b"/><path d="M48 46c0-8 8-8 8-16" stroke="currentColor" stroke-width="4" fill="none"/>',

    // Security, machinery and signs
    camera: '<rect x="20" y="36" width="44" height="30" rx="4" fill="currentColor"/><path d="M64 46 82 36v30L64 56Z" fill="currentColor"/><circle cx="42" cy="51" r="7" fill="#7f8a96"/>',
    lock: '<rect x="28" y="46" width="44" height="32" rx="5" fill="currentColor"/><path d="M36 46V36a14 14 0 0 1 28 0v10" stroke="currentColor" stroke-width="6" fill="none"/>',
    shield: '<path d="M50 20 76 30v20c0 16-12 26-26 32-14-6-26-16-26-32V30Z" fill="currentColor"/>',
    paw: '<ellipse cx="50" cy="62" rx="16" ry="13" fill="currentColor"/><ellipse cx="30" cy="44" rx="7" ry="9" fill="currentColor"/><ellipse cx="44" cy="32" rx="7" ry="9" fill="currentColor"/><ellipse cx="58" cy="32" rx="7" ry="9" fill="currentColor"/><ellipse cx="72" cy="44" rx="7" ry="9" fill="currentColor"/>',
    gear: '<circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" stroke-width="10" stroke-dasharray="7 6"/><circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" stroke-width="7"/>',
    crush:
        '<rect x="24" y="20" width="52" height="14" fill="currentColor"/><rect x="24" y="66" width="52" height="14" fill="currentColor"/><path d="M50 38v10M44 44l6 8 6-8M50 62V52" stroke="currentColor" stroke-width="5" fill="none"/>',
    estop: '<circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="50" cy="50" r="17" fill="currentColor"/>',
    info: '<circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="6"/><rect x="45" y="44" width="10" height="24" rx="2" fill="currentColor"/><circle cx="50" cy="34" r="5" fill="currentColor"/>',
    rows: '<rect x="24" y="28" width="52" height="8" rx="2" fill="currentColor"/><rect x="24" y="46" width="52" height="8" rx="2" fill="currentColor"/><rect x="24" y="64" width="52" height="8" rx="2" fill="currentColor"/>',
    stand: '<path d="M50 22 24 78M50 22l26 56M33 58h34" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/>',
    frame:
        '<rect x="22" y="26" width="56" height="48" fill="none" stroke="currentColor" stroke-width="7"/><rect x="36" y="40" width="28" height="20" fill="currentColor"/>',
    bracket:
        '<path d="M28 22v52h44" stroke="currentColor" stroke-width="9" fill="none"/><path d="M28 56 56 74" stroke="currentColor" stroke-width="6"/>',
    pencil: '<path d="M26 74l4-14L64 26l10 10-34 34Z" fill="currentColor"/><path d="M60 30l10 10" stroke="#7f8a96" stroke-width="3"/>',
    braille:
        '<g fill="currentColor"><circle cx="38" cy="32" r="7"/><circle cx="62" cy="32" r="7"/><circle cx="38" cy="52" r="7"/><circle cx="38" cy="72" r="7"/><circle cx="62" cy="72" r="7"/></g>',
    tag: '<path d="M22 50 50 22h28v28L50 78Z" fill="currentColor"/><circle cx="64" cy="36" r="5" fill="#7f8a96"/>',

    // Hazards, first aid and goods
    heart: '<path d="M50 78 24 50a15 15 0 0 1 26-14 15 15 0 0 1 26 14Z" fill="currentColor"/>',
    aed: '<path d="M50 78 24 50a15 15 0 0 1 26-14 15 15 0 0 1 26 14Z" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M54 36 42 54h12l-6 16" stroke="currentColor" stroke-width="5" fill="none" stroke-linejoin="round"/>',
    eye: '<path d="M16 50q34-34 68 0-34 34-68 0Z" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="50" cy="50" r="10" fill="currentColor"/>',
    book: '<path d="M24 26h24a6 6 0 0 1 6 6v46a6 6 0 0 0-6-6H24Z M76 26H52a6 6 0 0 0-6 6v46a6 6 0 0 1 6-6h24Z" fill="currentColor"/>',
    spill: '<path d="M50 20c8 10 14 18 14 26a14 14 0 0 1-28 0c0-8 6-16 14-26Z" fill="currentColor"/><ellipse cx="50" cy="72" rx="28" ry="8" fill="currentColor"/>',
    barrel: '<rect x="30" y="22" width="40" height="56" rx="8" fill="currentColor"/><path d="M30 38h40M30 62h40" stroke="#7f8a96" stroke-width="4"/>',
    cylinder:
        '<rect x="34" y="30" width="32" height="48" rx="12" fill="currentColor"/><rect x="44" y="20" width="12" height="12" fill="currentColor"/>',
    burst: '<path d="M50 14 58 36 80 28 68 48 88 58 66 62 70 86 50 70 30 86 34 62 12 58 32 48 20 28 42 36Z" fill="currentColor"/>',
    check: '<path d="M24 54 42 72 78 30" stroke="currentColor" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    xmark: '<path d="M28 28 72 72M72 28 28 72" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>',
    magnifier:
        '<circle cx="44" cy="44" r="18" fill="none" stroke="currentColor" stroke-width="7"/><path d="M58 58 76 76" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>',
    clock: '<circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" stroke-width="6"/><path d="M50 32v18l12 8" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round"/>',
    hand: '<path d="M32 50V30a4 4 0 0 1 8 0v14M40 44V24a4 4 0 0 1 8 0v20M48 44V26a4 4 0 0 1 8 0v18M56 44V32a4 4 0 0 1 8 0v26c0 14-8 22-18 22s-16-8-20-18l-4-10a4 4 0 0 1 8-3Z" fill="currentColor"/>',
    glove: '<path d="M32 78V50l-8-12a4 4 0 0 1 7-4l7 10V24a4 4 0 0 1 8 0v20V20a4 4 0 0 1 8 0v24V24a4 4 0 0 1 8 0v26l6-8a4 4 0 0 1 6 5L66 62v16Z" fill="currentColor"/>',
    boot: '<path d="M30 24h20v22l24 12v20H30Z" fill="currentColor"/>',
    ear: '<path d="M64 44a14 14 0 0 0-28 0c0 12 8 14 8 24a8 8 0 0 0 16 0" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 44a4 4 0 0 1 8 0" stroke="currentColor" stroke-width="5" fill="none"/>',
    thermo: '<path d="M34 34q-6-8 0-14M50 34q-6-8 0-14M66 34q-6-8 0-14" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="24" y="46" width="52" height="12" rx="3" fill="currentColor"/>',
    step: '<path d="M22 28h20v16h16v16h20v14H22Z" fill="currentColor"/>',
    falling:
        '<rect x="34" y="18" width="32" height="22" fill="currentColor"/><path d="M50 46v22M40 60l10 14 10-14" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    box: '<path d="M24 36 50 24l26 12v30L50 78 24 66Z" fill="currentColor"/><path d="M24 36l26 12 26-12M50 48v30" stroke="#7f8a96" stroke-width="3" fill="none"/>',
    rack: '<path d="M26 22v58M74 22v58M26 40h48M26 62h48" stroke="currentColor" stroke-width="6" fill="none"/><rect x="34" y="28" width="14" height="12" fill="currentColor"/><rect x="54" y="50" width="14" height="12" fill="currentColor"/>',
};

/** Sign drawings that exist, for the dashboard's symbol list. */
export const SIGN_SYMBOLS = Object.keys(SIGN_SYM);

/** Types without a drawing frame get a neutral plate showing the sign code. */
const plate = (code: string) =>
    `<svg viewBox="0 0 100 100" role="img"><rect x="4" y="18" width="92" height="64" rx="8" fill="#16171c"/><rect x="9" y="23" width="82" height="54" rx="5" fill="none" stroke="#fdca0f" stroke-width="3"/><text x="50" y="57" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="700" fill="#fff">${code}</text></svg>`;

/** True when the sign can be drawn from its type and symbol (no upload needed). */
export const hasDrawing = (s: any) =>
    !!SIGN_ART[s.type] && SIGN_SYM[s.sym] !== undefined;

export const signArt = (s: any) => {
    const frame = SIGN_ART[s.type];
    const sym = SIGN_SYM[s.sym];
    // A sign with no symbol (or a type with no frame) still shows its code.
    return frame && sym !== undefined ? frame(sym) : plate(String(s.code ?? ''));
};
