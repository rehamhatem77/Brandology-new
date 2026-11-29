/*
 * The built-in ISO 7010 drawings. Which sign uses which drawing, its colours family,
 * names and sizes are in the database (dashboard > Safety signs).
 */
export const SIGN_ART: Record<string, any> = {
    warning: (s: any) =>
        `<svg viewBox="0 0 100 90" role="img"><path d="M50 4 96 86H4Z" fill="#fdca0f" stroke="#16171c" stroke-width="7" stroke-linejoin="round"/>${s}</svg>`,
    prohibition: (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><circle cx="50" cy="50" r="44" fill="#fff" stroke="#c0362c" stroke-width="10"/>${s}<path d="M19 19 81 81" stroke="#c0362c" stroke-width="10"/></svg>`,
    mandatory: (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><circle cx="50" cy="50" r="46" fill="#1d5fb4"/>${s}</svg>`,
    emergency: (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><rect x="4" y="4" width="92" height="92" rx="6" fill="#13804f"/>${s}</svg>`,
    fire: (s: any) =>
        `<svg viewBox="0 0 100 100" role="img"><rect x="4" y="4" width="92" height="92" rx="6" fill="#c0362c"/>${s}</svg>`,
};
export const SIGN_SYM: Record<string, any> = {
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
};
export const signArt = (s: any) => SIGN_ART[s.type](SIGN_SYM[s.sym]);
