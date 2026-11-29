import type { ReactNode } from 'react';

/*
 * The one type scale of the public site, taken from the Homepage.
 * Archivo for headings (IBM Plex Sans Arabic on Arabic pages, set in site.css).
 * Every page uses these levels, so headings never drift apart.
 */
export const TITLE = {
    /** Page hero headline */
    hero: 'text-h1 font-black uppercase rtl:normal-case',
    /** Long, generated headlines: article and sign names */
    article: 'text-h1-sm font-black uppercase rtl:normal-case',
    /** Section headline */
    section: 'text-h2 font-extrabold uppercase rtl:normal-case',
    /** Headline of a panel, form or article sub-section */
    panel: 'text-[clamp(24px,2.6vw,32px)] leading-[1.15] font-extrabold uppercase rtl:normal-case',
    /** Card and column headline */
    card: 'text-[22px] leading-snug font-extrabold',
    /** Small card headline (projects, articles, signs) */
    item: 'text-[19px] leading-snug font-extrabold',
} as const;

type Props = {
    level?: keyof typeof TITLE;
    as?: 'h1' | 'h2' | 'h3' | 'h4';
    className?: string;
    children: ReactNode;
} & Record<string, unknown>;

const TAG: Record<keyof typeof TITLE, 'h1' | 'h2' | 'h3'> = {
    hero: 'h1',
    article: 'h1',
    section: 'h2',
    panel: 'h2',
    card: 'h3',
    item: 'h3',
};

export default function Title({
    level = 'section',
    as,
    className,
    children,
    ...props
}: Props) {
    const Heading = as ?? TAG[level];
    return (
        <Heading
            className={
                className ? `${TITLE[level]} ${className}` : TITLE[level]
            }
            {...props}
        >
            {children}
        </Heading>
    );
}
