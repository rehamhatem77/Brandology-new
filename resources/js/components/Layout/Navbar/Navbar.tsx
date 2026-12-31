
import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Button, Icon, L, cx } from '@/components/site/ui';
import { useSite } from '@/lib/site/content';
import { useLang } from '@/lib/site/i18n';
import LanguageSwitcher from './LanguageSwitcher';
import MobileMenu from './MobileMenu';
import NavLinks from './NavLinks';
import QuoteCount from './QuoteCount';
import ThemeToggle from './ThemeToggle';

/** Responsive floating capsule header. */
export default function Navbar() {
    const { __ } = useLang();
    const { url } = usePage();
    const { settings } = useSite();

    const [open, setOpen] = useState(false);
    const [hidden, setHidden] = useState(false);

    // Close menu when navigating.
    useEffect(() => {
        setOpen(false);
    }, [url]);

    // Hide header while scrolling down, reveal while scrolling up.
    useEffect(() => {
        let last = window.scrollY;

        const onScroll = () => {
            const y = window.scrollY;

            if (y > 260 && y > last + 6) {
                setHidden(true);
            } else if (y < last - 6 || y < 120) {
                setHidden(false);
            }

            last = y;
        };

        window.addEventListener('scroll', onScroll, {
            passive: true,
        });

        return () => {
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    return (
        <>
            <header
                className={cx(
                    'fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-3 sm:pt-3',
                    'transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]',
                    hidden && !open
                        ? '-translate-y-[140%]'
                        : 'translate-y-0',
                )}
            >
                <div
                    className={cx(
                        // Main container
                        'mx-auto flex w-full max-w-[1240px] min-w-0 items-center',
                        'justify-between rounded-full border border-ink-2',
                        'bg-black/95 text-white shadow-[0_12px_32px_rgba(0,0,0,.35)] backdrop-blur',

                        // Responsive height and spacing
                        'h-[56px] gap-1 px-2.5',
                        'min-[400px]:h-[60px] min-[400px]:gap-1.5',
                        'sm:h-[64px] sm:gap-2 sm:px-4',
                        'min-[1100px]:h-[68px] min-[1100px]:gap-3 min-[1100px]:ps-6 min-[1100px]:pe-2.5',
                    )}
                >
                    {/* Logo */}
                    <L
                        to="/"
                        aria-label={settings.name}
                        className="flex min-w-0 shrink-0 items-center"
                    >
                        <img
                            src={settings.logo}
                            alt={settings.name}
                            width="62"
                            height="46"
                            className={cx(
                                'h-[32px] w-auto max-w-[62px] object-contain',
                                'min-[400px]:h-[35px]',
                                'sm:h-[38px]',
                                'min-[1100px]:h-[42px] min-[1100px]:max-w-none',
                            )}
                        />
                    </L>

                    {/* Desktop navigation */}
                    <NavLinks />

                    {/* Header actions */}
                    
{/* Header actions */}
<div className="flex shrink-0 items-center justify-end gap-1 min-[400px]:gap-1.5 sm:gap-2">

    {/* Language */}
    <div className="shrink-0">
        <LanguageSwitcher />
    </div>

    {/* Theme */}
    <div className="shrink-0 [&_button]:!h-[34px] [&_button]:!w-[34px] min-[400px]:[&_button]:!h-[36px] min-[400px]:[&_button]:!w-[36px] sm:[&_button]:!h-10 sm:[&_button]:!w-10">
        <ThemeToggle />
    </div>

    {/* Quote - only visible on screens 480px and wider */}
    <div className="hidden shrink-0 min-[480px]:flex">
        <Button
            to="/quote"
            className="!min-h-9 !rounded-full !px-3 sm:!min-h-10 sm:!px-4 min-[1100px]:!min-h-11 min-[1100px]:!px-5"
        >
            <span className="text-[11px] sm:text-xs min-[1100px]:text-sm">
                {__('nav.quote')}
            </span>
            <QuoteCount />
        </Button>
    </div>

    {/* Mobile menu - always visible below 1100px */}
    <button
        type="button"
        aria-label={__('nav.menu')}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
        className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20 min-[400px]:h-[38px] min-[400px]:w-[38px] sm:h-10 sm:w-10 min-[1100px]:hidden"
    >
        <Icon.Menu />
    </button>
</div>

                </div>
            </header>

            {/* Mobile fullscreen navigation */}
            {open && (
                <MobileMenu onClose={() => setOpen(false)} />
            )}
        </>
    );
}
