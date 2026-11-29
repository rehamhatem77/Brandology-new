import type { ComponentProps, ReactNode } from 'react';
import { L } from '@/components/site/ui';
import type { MenuLink } from '@/types/site';

/** One menu entry: a page of this site (localised) or an address elsewhere. */
export default function MenuAnchor({
    item,
    children,
    ...props
}: {
    item: MenuLink;
    children: ReactNode;
} & Pick<ComponentProps<'a'>, 'className' | 'style' | 'aria-current'>) {
    const external = !item.url.startsWith('/') || item.newTab;

    return external ? (
        <a
            href={item.url}
            target={item.newTab ? '_blank' : undefined}
            rel="noopener"
            {...props}
        >
            {children}
        </a>
    ) : (
        <L to={item.url} {...props}>
            {children}
        </L>
    );
}
