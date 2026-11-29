import { Button, Icon, cx } from '@/components/site/ui';
import { useSite } from '@/lib/site/content';
import { useLang } from '@/lib/site/i18n';
import MenuAnchor from './MenuAnchor';
import QuoteCount from './QuoteCount';
import { useActive } from './NavLinks';

/** Full-screen menu for narrow screens. */
export default function MobileMenu({ onClose }: { onClose: () => void }) {
    const { __ } = useLang();
    const active = useActive();
    const { menus, settings } = useSite();
    return (
        <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={__('ui.menu')}
            className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-orange px-6 pt-5 pb-8 text-black min-[1100px]:hidden"
        >
            <div className="flex items-center justify-between">
                <img
                    src={settings.logo}
                    alt=""
                    className="h-11 w-auto brightness-0"
                />
                <button
                    type="button"
                    aria-label={__('ui.close')}
                    onClick={onClose}
                    className="grid h-12 w-12 place-items-center rounded-full bg-black text-orange"
                >
                    <Icon.Close />
                </button>
            </div>
            <nav className="mt-8 grid gap-1">
                {menus.header.map((item, i) => (
                    <MenuAnchor
                        key={item.url + item.label}
                        item={item}
                        style={{ animationDelay: `${i * 55}ms` }}
                        className={cx(
                            'animate-rise font-display text-[clamp(30px,9vw,52px)] font-black uppercase leading-[1.12] no-underline rtl:normal-case',
                            active(item.url)
                                ? 'text-yellow [-webkit-text-stroke:2px_#16171c]'
                                : 'text-black',
                        )}
                    >
                        {item.label}
                    </MenuAnchor>
                ))}
            </nav>
            <div className="mt-auto grid gap-4 pt-10">
                <Button to="/quote" variant="black" className="w-full">
                    {__('nav.quote')}
                    <QuoteCount />
                </Button>
                <p dir="ltr" className="text-center font-semibold">
                    {settings.phone}
                </p>
            </div>
        </div>
    );
}
