import { Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { useDir, useT } from '@/lib/admin/i18n';
import type { AuthLayoutProps } from '@/types';

/** Sign-in screens: the brand on black beside the form. `title` is a key under admin.auth. */
export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const t = useT();
    const dir = useDir();
    const locale = usePage().props.locale as string;

    useEffect(() => {
        document.documentElement.lang = locale;
        document.documentElement.dir = dir;
    }, [locale, dir]);

    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-[1.1fr_1fr]">
            <div className="relative hidden flex-col justify-between overflow-hidden bg-black p-12 text-white lg:flex">
                <span
                    aria-hidden="true"
                    className="absolute -end-24 -bottom-24 size-80 rounded-full bg-orange"
                />
                <span
                    aria-hidden="true"
                    className="dots absolute end-24 top-16 h-40 w-56 text-yellow opacity-60"
                />
                <a href="/" className="relative w-fit">
                    <img src="/logo.png" alt="Brandology" className="h-20" />
                </a>
                <p className="relative max-w-[14ch] font-display text-5xl leading-tight font-black uppercase rtl:font-arabic">
                    {t('auth.slogan')}
                </p>
                <span className="relative text-sm text-grey-400">
                    {t('app.name')}
                </span>
            </div>
            <div className="flex flex-col items-center justify-center p-6 md:p-10">
                <div className="w-full max-w-sm">
                    <div className="flex flex-col gap-8">
                        <div className="flex flex-col items-center gap-4">
                            <Link href="/" className="lg:hidden">
                                <img
                                    src="/logo.png"
                                    alt="Brandology"
                                    className="h-16 rounded-[10px] bg-black p-2"
                                />
                            </Link>
                            <div className="space-y-2 text-center">
                                <h1 className="font-display text-2xl font-black rtl:font-arabic">
                                    {title && t(`auth.${title}`)}
                                </h1>
                                <p className="text-center text-sm text-muted-foreground">
                                    {description && t(`auth.${description}`)}
                                </p>
                            </div>
                        </div>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
