import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useSite } from '@/lib/site/content';
import type { SiteAppearance } from '@/types/site';

export type Theme = 'light' | 'dark';
interface ThemeApi {
    theme: Theme;
    toggle: (origin?: { x: number; y: number }) => void;
}

const Ctx = createContext<ThemeApi>({ theme: 'light', toggle: () => {} });
export const useTheme = () => useContext(Ctx);

const resolve = (theme: SiteAppearance['theme']): Theme => {
    if (theme !== 'system') return theme;
    return typeof matchMedia === 'function' &&
        matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
};

/** "#16171c" -> "22 23 28", the form the surface variables use. */
const channels = (hex: string) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ');

/** CSS variables for the colours set in the dashboard. */
function palette(appearance: SiteAppearance, theme: Theme): CSSProperties {
    const vars: Record<string, string> = {};
    for (const [name, value] of Object.entries(appearance.brand)) {
        if (value) vars[`--brd-${name}`] = value;
    }
    for (const [name, value] of Object.entries(appearance[theme])) {
        if (value) vars[`--brd-${name}`] = channels(value);
    }
    return vars as CSSProperties;
}

/**
 * Light / dark mood of the public site. The starting mood and every colour come from the
 * dashboard; a visitor's own switch is remembered in a cookie so the server knows it too.
 * The mood lives on the site wrapper (.brd-site), apart from the dashboard's appearance.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
    const { appearance } = useSite();
    const [theme, setTheme] = useState<Theme>(() => resolve(appearance.theme));
    const wrap = useRef<HTMLDivElement | null>(null);

    // follow a change made in the dashboard (or by moving between languages)
    useEffect(() => setTheme(resolve(appearance.theme)), [appearance.theme]);

    const toggle = useCallback(
        (origin?: { x: number; y: number }) => {
            const next: Theme = theme === 'dark' ? 'light' : 'dark';
            const doc = document as Document & {
                startViewTransition?: (cb: () => void) => {
                    ready: Promise<void>;
                };
            };
            const reduced = matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;
            const apply = () => {
                wrap.current?.classList.toggle('brd-dark', next === 'dark');
                setTheme(next);
                document.cookie = `brd_theme=${next};path=/;max-age=31536000;SameSite=Lax`;
            };
            if (!doc.startViewTransition || reduced) {
                apply();
                return;
            }
            const x = origin?.x ?? innerWidth / 2;
            const y = origin?.y ?? 0;
            const r = Math.hypot(
                Math.max(x, innerWidth - x),
                Math.max(y, innerHeight - y),
            );
            const vt = doc.startViewTransition(apply);
            vt.ready
                .then(() => {
                    document.documentElement.animate(
                        {
                            clipPath: [
                                `circle(0px at ${x}px ${y}px)`,
                                `circle(${r}px at ${x}px ${y}px)`,
                            ],
                        },
                        {
                            duration: 750,
                            easing: 'cubic-bezier(.2,.8,.2,1)',
                            pseudoElement: '::view-transition-new(root)',
                        },
                    );
                })
                .catch(() => {});
        },
        [theme],
    );

    return (
        <Ctx.Provider value={{ theme, toggle }}>
            <div
                ref={wrap}
                style={palette(appearance, theme)}
                className={`brd-site${theme === 'dark' ? ' brd-dark' : ''}`}
            >
                {children}
            </div>
        </Ctx.Provider>
    );
}
