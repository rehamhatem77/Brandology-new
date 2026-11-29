import { Link, router, usePage } from '@inertiajs/react';
import {
    ExternalLink,
    Languages,
    LogOut,
    Monitor,
    Moon,
    Sun,
    UserRound,
} from 'lucide-react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
    useSidebar,
} from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import type { Appearance } from '@/hooks/use-appearance';
import { useInitials } from '@/hooks/use-initials';
import { useDir, useT } from '@/lib/admin/i18n';
import { ADMIN_NAV, currentLink } from '@/lib/admin/nav';

function AdminSidebar() {
    const t = useT();
    const dir = useDir();
    const { url, props } = usePage();
    const { setOpenMobile } = useSidebar();
    const permissions = props.auth.user?.permissions ?? [];
    const inbox = props.inbox as { messages: number; quotes: number } | null;
    const active = currentLink(url);

    // close the drawer on small screens after moving to another page
    useEffect(() => setOpenMobile(false), [url, setOpenMobile]);

    return (
        <Sidebar
            collapsible="icon"
            side={dir === 'rtl' ? 'right' : 'left'}
            dir={dir}
        >
            <SidebarHeader className="border-b border-sidebar-border py-4">
                <Link
                    href="/dashboard"
                    className="flex items-center gap-3 px-1"
                >
                    <img
                        src="/logo.png"
                        alt=""
                        className="h-9 w-auto shrink-0 group-data-[collapsible=icon]:h-6"
                    />
                    <span className="font-display text-sm leading-tight font-extrabold tracking-wide text-white uppercase group-data-[collapsible=icon]:hidden rtl:font-arabic rtl:normal-case">
                        {t('app.name')}
                    </span>
                </Link>
            </SidebarHeader>
            <SidebarContent>
                {ADMIN_NAV.map((group) => {
                    const links = group.links.filter(
                        (l) =>
                            !l.can ||
                            l.can.some((p) => permissions.includes(p)),
                    );
                    if (!links.length) return null;

                    return (
                        <SidebarGroup key={group.key} className="py-1">
                            <SidebarGroupLabel className="text-grey-400">
                                {t(`nav.groups.${group.key}`)}
                            </SidebarGroupLabel>
                            <SidebarMenu>
                                {links.map((item) => {
                                    const count = item.badge
                                        ? inbox?.[item.badge]
                                        : 0;

                                    return (
                                        <SidebarMenuItem key={item.key}>
                                            <SidebarMenuButton
                                                asChild
                                                isActive={
                                                    active?.key === item.key
                                                }
                                                tooltip={t(`nav.${item.key}`)}
                                                className="rounded-full px-3 data-[active=true]:bg-orange data-[active=true]:font-bold data-[active=true]:text-black"
                                            >
                                                <Link href={item.href}>
                                                    <item.icon />
                                                    <span>
                                                        {t(`nav.${item.key}`)}
                                                    </span>
                                                </Link>
                                            </SidebarMenuButton>
                                            {count ? (
                                                <SidebarMenuBadge className="rounded-full bg-yellow text-black peer-data-[active=true]/menu-button:bg-black peer-data-[active=true]/menu-button:text-yellow ltr:right-2 rtl:right-auto rtl:left-2">
                                                    {count}
                                                </SidebarMenuBadge>
                                            ) : null}
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroup>
                    );
                })}
            </SidebarContent>
        </Sidebar>
    );
}

const THEMES: Array<[Appearance, typeof Sun]> = [
    ['light', Sun],
    ['dark', Moon],
    ['system', Monitor],
];

/** Language and light / dark switches plus the account menu. Choices are saved to the account. */
function HeaderActions() {
    const t = useT();
    const dir = useDir();
    const { props } = usePage();
    const { appearance, updateAppearance } = useAppearance();
    const initials = useInitials();
    const user = props.auth.user;
    const locale = props.locale as string;

    const save = (data: Record<string, string>) =>
        router.patch('/preferences', data, {
            preserveScroll: true,
            preserveState: true,
        });
    const ThemeIcon = THEMES.find(([v]) => v === appearance)?.[1] ?? Monitor;

    return (
        <div className="flex items-center gap-1.5">
            <Button
                asChild
                variant="ghost"
                size="sm"
                className="hidden rounded-full sm:inline-flex"
            >
                <a
                    href={locale === 'ar' ? '/ar' : '/'}
                    target="_blank"
                    rel="noopener"
                >
                    <ExternalLink />
                    {t('app.view_site')}
                </a>
            </Button>
            <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                lang={locale === 'ar' ? 'en' : 'ar'}
                onClick={() => save({ locale: locale === 'ar' ? 'en' : 'ar' })}
            >
                <Languages />
                {locale === 'ar' ? 'English' : 'العربية'}
            </Button>
            <DropdownMenu dir={dir}>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="size-8 rounded-full"
                        aria-label={t('app.theme')}
                    >
                        <ThemeIcon />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {THEMES.map(([value, Icon]) => (
                        <DropdownMenuItem
                            key={value}
                            onClick={() => {
                                updateAppearance(value);
                                save({ theme: value });
                            }}
                            className={
                                appearance === value ? 'font-bold' : undefined
                            }
                        >
                            <Icon />
                            {t(`options.${value}`)}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
            {user && (
                <DropdownMenu dir={dir}>
                    <DropdownMenuTrigger
                        className="rounded-full ring-orange outline-none focus-visible:ring-2"
                        aria-label={t('app.account')}
                        data-test="account-menu"
                    >
                        <Avatar className="size-9 border-2 border-orange">
                            <AvatarImage
                                src={user.avatar ?? undefined}
                                alt={user.name}
                                className="object-cover"
                            />
                            <AvatarFallback className="bg-yellow text-xs font-bold text-black">
                                {initials(user.name)}
                            </AvatarFallback>
                        </Avatar>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-56">
                        <DropdownMenuLabel>
                            <div className="grid">
                                <span>{user.name}</span>
                                <span className="text-xs font-normal text-muted-foreground">
                                    {user.role ?? user.email}
                                </span>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href="/settings/profile" className="w-full">
                                <UserRound />
                                {t('app.my_profile')}
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="w-full"
                                onClick={() => router.flushAll()}
                                data-test="logout-button"
                            >
                                <LogOut />
                                {t('app.log_out')}
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </div>
    );
}

/** Frame of every dashboard screen: black brand sidebar, header and the page. */
export default function AdminLayout({ children }: { children: ReactNode }) {
    const t = useT();
    const dir = useDir();
    const { url, props } = usePage();
    const locale = props.locale as string;
    const saved = props.auth.user?.theme as Appearance | undefined;
    const { appearance, updateAppearance } = useAppearance();
    const current = currentLink(url);
    const title = url.startsWith('/settings/')
        ? t('app.my_profile')
        : current
          ? t(`nav.${current.key}`)
          : t('app.name');

    // the document follows the account's language
    useEffect(() => {
        document.documentElement.lang = locale;
        document.documentElement.dir = dir;
    }, [locale, dir]);

    // and its light / dark choice, also on a new device
    useEffect(() => {
        if (saved && saved !== appearance) updateAppearance(saved);
        // only when the saved choice changes
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [saved]);

    return (
        <SidebarProvider defaultOpen={props.sidebarOpen}>
            <AdminSidebar />
            <SidebarInset className="min-w-0 overflow-x-clip">
                <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur">
                    <div className="flex min-w-0 items-center gap-2">
                        <SidebarTrigger className="rtl:-scale-x-100" />
                        <span className="truncate font-display text-sm font-bold uppercase rtl:font-arabic rtl:normal-case">
                            {title}
                        </span>
                    </div>
                    <HeaderActions />
                </header>
                <div className="stripe-thin" aria-hidden="true" />
                <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
