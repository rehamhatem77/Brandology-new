import { router } from '@inertiajs/react';
import { createContext, useCallback, useContext, useRef } from 'react';
import type { ReactNode } from 'react';
import { gsap, prefersReduced } from '@/lib/site/reveals';

interface TransitionApi {
    go: (to: string) => void;
}
const Ctx = createContext<TransitionApi | null>(null);
export const useTransition = () => useContext(Ctx);

/**
 * Page transition: the page fades out, the next one fades in. Slow loads show
 * Inertia's thin progress bar (see app.tsx). Links call go(path); page
 * animations wait on window.__brdHold until the new page starts to appear.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
    const busy = useRef(false);

    const go = useCallback((to: string) => {
        const leaving = document.querySelector('main');
        if (busy.current || prefersReduced() || !leaving) {
            router.visit(to);
            return;
        }
        busy.current = true;
        window.__brdHold = new Promise<void>((resolve) => {
            window.__brdRelease = resolve;
        });
        const release = () => {
            window.__brdRelease?.();
            window.__brdHold = null;
            busy.current = false;
        };

        gsap.to(leaving, {
            opacity: 0,
            duration: 0.18,
            ease: 'power1.out',
            onComplete: () => {
                router.visit(to, {
                    onFinish: () => {
                        // wait a frame so the new page is in the document
                        requestAnimationFrame(() => {
                            const arriving = document.querySelector('main');
                            release();
                            if (arriving) {
                                gsap.fromTo(
                                    arriving,
                                    { opacity: 0 },
                                    {
                                        opacity: 1,
                                        duration: 0.35,
                                        ease: 'power1.out',
                                        clearProps: 'opacity',
                                    },
                                );
                            }
                        });
                    },
                });
            },
        });
    }, []);

    return <Ctx.Provider value={{ go }}>{children}</Ctx.Provider>;
}
