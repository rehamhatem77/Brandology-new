/* Shapes of what the public site receives from Laravel (app/Support/SiteContent.php). */

export type Lang = 'en' | 'ar';

export type ServiceColor =
    | 'blue'
    | 'orange'
    | 'signal'
    | 'green'
    | 'yellow'
    | 'grey';

export interface Service {
    /** the address slug, e.g. "print" */
    id: string;
    title: string;
    summary: string;
    intro: string;
    features: string[];
    deliverables: string[];
    faq: Array<{ q: string; a: string }>;
    image: string | null;
    icon: 'social' | 'web' | 'identity' | 'print' | 'signs' | 'photo';
    color: ServiceColor;
    cardStyle: 'orange' | 'yellow' | 'black';
    category: string | null;
}

export interface Project {
     id: string;
    title: string;
    tag: string;
    text: string;
    img: string | null;
    cats: string[];
    gallery: Array<{
        url: string;
        alt: string;
    }>;
}

export interface ProjectDetail {
    id: string;
    title: string;
    tag: string;
    summary: string;
    lead: string;
    image: string | null;
    cover: string | null;
    color: ServiceColor | null;
    facts: Array<{ label: string; value: string }>;
    story: Array<{ label: string; title: string; text: string }>;
    resultsLabel: string;
    resultsTitle: string;
    results: Array<{ value: string; label: string }>;
    gallery: Array<{ url: string; alt: string }>;
}

/** A block of an article body: paragraph, heading or list. */
export type Block = [string, string | string[]];

export interface Post {
    id: string;
    title: string;
    excerpt: string;
    body: Block[];
    img: string | null;
    date: string;
    cat: string | null;
    category: string | null;
    color: ServiceColor | null;
}

export interface Sign {
    code: string;
    name: string;
    use: string;
    type: string;
    sym: string | null;
    image: string | null;
    /** Extra pictures after the main one. */
    gallery: string[];
    sizes: string[];
    mats: string[];
    sec: string[];
}

export interface Term {
    id: string;
    label: string;
    description: string;
    color: ServiceColor | null;
}

/** Where the sign catalogue is: one page of results, chosen on the server. */
export interface SignPage {
    current: number;
    last: number;
    /** signs that match the filters */
    total: number;
    /** every sign of the catalogue */
    all: number;
    perPage: number;
    filters: { type: string[]; mat: string[]; sec: string[] };
}

export interface SignMeta {
    types: Term[];
    materials: Term[];
    sectors: Term[];
}

export interface ClientGroup {
    id: string;
    label: string;
    clients: Array<{
        name: string;
        logo: string | null;
        website: string | null;
    }>;
}

export interface Testimonial {
    id: number;
    quote: string;
    author: string;
}

export interface Collections {
    projects?: Project[];
    posts?: Post[];
    postCategories?: Term[];
    signs?: Sign[];
    signMeta?: SignMeta;
    signPage?: SignPage;
    clientGroups?: ClientGroup[];
    testimonials?: Testimonial[];
}

export interface MenuLink {
    url: string;
    label: string;
    newTab: boolean;
}

export type MoodColors = Record<
    'surface' | 'surface2' | 'fg' | 'dim' | 'line',
    string | null
>;

export interface SiteAppearance {
    theme: 'light' | 'dark' | 'system';
    allowToggle: boolean;
    brand: Record<'orange' | 'yellow' | 'black', string | null>;
    light: MoodColors;
    dark: MoodColors;
}

export interface SiteData {
    services: Service[];
    menus: { header: MenuLink[]; footer: MenuLink[] };
    settings: {
        name: string;
        logo: string;
        tagline: string;
        copyright: string;
        established: string;
        phone: string;
        whatsapp: string;
        email: string;
        address: string;
        hours: string;
        hoursLong: string;
        social: Record<'facebook' | 'instagram' | 'linkedin', string | null>;
    };
    appearance: SiteAppearance;
    languages: Array<{ code: Lang; native_name: string; direction: string }>;
}

export interface Seo {
    title: string;
    description: string;
    keywords: string;
    ogTitle: string;
    ogDescription: string;
    image: string | null;
    canonical: string;
    noIndex: boolean;
    alternates: Partial<Record<Lang, string>>;
}

/** One editable block of a page. Its fields are described in app/Support/SectionTypes.php. */
export interface PageSection {
    id: number;
    type: string;
    content: Record<string, any>;
    settings: Record<string, any>;
}

export interface PageData {
    slug: string;
    title: string;
    sections: PageSection[];
}
