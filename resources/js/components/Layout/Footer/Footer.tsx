import { L } from '@/components/site/ui';
import MenuAnchor from '@/components/Layout/Navbar/MenuAnchor';
import { useSite } from '@/lib/site/content';
import { useLang } from '@/lib/site/i18n';
import { prefersReduced } from '@/lib/site/reveals';
import SocialLinks from './SocialLinks';

const heading =
    'mb-[18px] font-mono text-[13px] font-medium uppercase tracking-[.12em] text-white rtl:font-arabic';

/** Site footer. It lifts over the last section like every other sheet. */
export default function Footer() {
    const { __ } = useLang();
    const { menus, services, settings } = useSite();
    const toTop = () =>
        window.__lenis
            ? window.__lenis.scrollTo(0)
            : window.scrollTo({
                  top: 0,
                  behavior: prefersReduced() ? 'auto' : 'smooth',
              });
    return (
        <footer className="relative -mt-10 rounded-t-[40px] bg-black text-[15px] text-[#c9c9cd] md:-mt-14 md:rounded-t-[72px]">
            <div className="container-site">
                <div className="grid gap-10 pt-24 pb-12 sm:grid-cols-2 md:pt-32 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
                    <div>
                        <L to="/">
                            <img
                                src={settings.logo}
                                alt={settings.name}
                                className="mb-[18px] h-[72px] w-auto"
                            />
                        </L>
                        <p>{settings.tagline}</p>
                        <SocialLinks />
                    </div>
                    <div>
                        <h4 className={heading}>{__('footer.quick')}</h4>
                        <ul className="grid gap-2.5">
                            {menus.footer.map((item) => (
                                <li key={item.url + item.label}>
                                    <MenuAnchor
                                        item={item}
                                        className="no-underline hover:text-orange"
                                    >
                                        {item.label}
                                    </MenuAnchor>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h4 className={heading}>{__('footer.services')}</h4>
                        <ul className="grid gap-2.5">
                            {services.map((service) => (
                                <li key={service.id}>
                                    <L
                                        to={
                                            service.id === 'signs'
                                                ? '/safety-signs'
                                                : `/services/${service.id}`
                                        }
                                        className="no-underline hover:text-orange"
                                    >
                                        {service.title}
                                    </L>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h4 className={heading}>{__('footer.hello')}</h4>
                        <ul className="grid gap-2.5">
                            <li>{settings.address}</li>
                            <li dir="ltr" className="rtl:text-right">
                                {settings.phone}
                            </li>
                            <li>{settings.email}</li>
                            <li>{settings.hours}</li>
                        </ul>
                    </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-2 py-[22px] font-mono text-[13px] text-grey-400">
                    <span>{settings.copyright}</span>
                    <span>{settings.established}</span>
                    <button
                        type="button"
                        onClick={toTop}
                        className="rounded-full border-2 border-ink-2 px-5 py-2 font-display font-bold text-white uppercase transition-colors hover:border-orange hover:text-orange rtl:font-arabic"
                    >
                        {__('footer.backToTop')}
                    </button>
                </div>
            </div>
        </footer>
    );
}
