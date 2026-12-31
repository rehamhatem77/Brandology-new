
import { useEffect } from 'react';
import { Button, Icon, cx } from '@/components/site/ui';
import { useSite } from '@/lib/site/content';
import { useLang } from '@/lib/site/i18n';
import MenuAnchor from './MenuAnchor';
import QuoteCount from './QuoteCount';
import { useActive } from './NavLinks';

export default function MobileMenu({
    onClose,
}: {
    onClose: () => void;
}) {
    const { __ } = useLang();
    const active = useActive();
    const { menus, settings } = useSite();

    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    return (
        <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={__('ui.menu')}
className="mobile-menu fixed inset-0 z-[60] flex h-[100dvh] flex-col overflow-y-auto overscroll-contain bg-orange px-5 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] text-black min-[1100px]:hidden"        >
            {/* Header */}
            <header className="flex shrink-0 items-center justify-between">
    <img
        src={settings.logo}
        alt="Brandology"
        className="h-7 w-auto max-w-[130px] object-contain brightness-0"
    />

    <button
        type="button"
        aria-label={__('ui.close')}
        onClick={onClose}
        className="grid h-9 w-9 place-items-center rounded-full bg-black text-orange"
    >
        <Icon.Close />
    </button>
</header>

            {/* Navigation */}
           <main className="flex min-h-0 flex-1 flex-col pt-[clamp(12px,3dvh,28px)]">

    <div className="mb-2 flex shrink-0 items-center justify-between">
        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/50">
            Explore
        </span>

        <span className="text-[9px] font-bold text-black/50">
            MENU / 00{menus.header.length}
        </span>
    </div>

    <nav className="grid shrink-0">
        {menus.header.map((item, i) => (
            <MenuAnchor
                key={item.url + item.label}
                item={item}
                style={{ animationDelay: `${i * 35}ms` }}
                className={cx(
                    'mobile-menu-link flex min-h-[clamp(36px,6.5dvh,52px)] items-center justify-between border-t border-black/15 py-1 font-display text-[clamp(21px,5.5vw,32px)] font-black uppercase leading-none tracking-[-0.04em] no-underline rtl:normal-case',
                    active(item.url) ? 'text-yellow' : 'text-black',
                )}
            >
                <span className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 text-[9px] text-black/40">
                        {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate">{item.label}</span>
                </span>

                <span className="shrink-0 text-sm opacity-40">↗</span>
            </MenuAnchor>
        ))}
        <div className="border-t border-black/15" />
    </nav>

    <div className="mt-auto shrink-0 pt-[clamp(12px,2dvh,22px)]">
        <Button
            to="/quote"
            variant="black"
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full text-xs font-bold"
        >
            {__('nav.quote')}
            <QuoteCount />
            <span>↗</span>
        </Button>

        <div className="mt-3 flex items-center justify-between gap-2">
            <a
                href={`tel:${settings.phone.replace(/\s/g, '')}`}
                dir="ltr"
                className="text-xs font-bold text-black no-underline"
            >
                {settings.phone}
            </a>

            <span className="text-[8px] font-bold uppercase tracking-wider text-black/50">
                Creative minds. Bold ideas.
            </span>
        </div>
    </div>
</main>

            <style>{`
                @keyframes mobileMenuReveal {
                    from {
                        opacity: 0;
                        transform: translateY(22px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .mobile-menu-link {
                    opacity: 0;
                    animation: mobileMenuReveal 550ms cubic-bezier(.2,.8,.2,1) forwards;
                }

                @media (prefers-reduced-motion: reduce) {
                    .mobile-menu-link {
                        opacity: 1;
                        animation: none;
                    }
                }
            `}</style>
        </div>
    );
}
