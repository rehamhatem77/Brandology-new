import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { PostCard, ProductCard, ProjectCard } from '@/components/site/Cards';
import Title from '@/components/site/Typography';
import ProjectPreview from '@/components/site/ProjectPreview';
import type { Project } from '@/types/site';
import {
    Button,
    Checks,
    Chips,
    ImgFrame,
    L,
    Reveal,
    Section,
    Tag,
} from '@/components/site/ui';
import { sized } from '@/Data/images';
import {
    useCollections,
    usePosts,
    useProjects,
    useServices,
    useSignMeta,
    useSignPage,
    useSigns,
} from '@/lib/site/content';
import { useLang } from '@/lib/site/i18n';
import { useQuote } from '@/lib/site/quote';
import type { SectionProps } from './types';

/** Every service in turn, text and picture swapping sides. */
export function ServiceList() {
    const { __ } = useLang();
    const { add, toast } = useQuote();
    const services = useServices();
    return (
        <Section tone="white">
            {services.map((service, i) => (
                <div
                    key={service.id}
                    id={service.id}
                    className="grid items-center gap-8 border-b border-line py-[72px] first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-2 md:gap-16"
                >
                    <Reveal className="grid gap-[18px]">
                        <Tag color={service.color}>
                            {service.category ?? service.title}
                        </Tag>
                        <Title>{service.title}</Title>
                        <p className="lead">{service.intro}</p>
                        <Checks items={service.features.slice(0, 4)} />
                        <div className="flex flex-wrap gap-3">
                            <Button to={`/services/${service.id}`} arrow>
                                {__('common.view')}
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    add({
                                        kind: 'service',
                                        id: service.id,
                                        qty: 1,
                                    });
                                    toast(
                                        `${__('common.added')}: ${service.title}`,
                                    );
                                }}
                            >
                                {__('common.add')}
                            </Button>
                        </div>
                    </Reveal>
                    <Reveal className={i % 2 ? 'md:-order-1' : ''}>
                        <L
                            to={`/services/${service.id}`}
                            tabIndex={-1}
                            aria-hidden="true"
                        >
                            <ImgFrame src={sized(service.image, 900, 680)} />
                        </L>
                    </Reveal>
                </div>
            ))}
        </Section>
    );
}

export function ProjectGrid({ page }: SectionProps) {
    const { __ } = useLang();
    const { url } = usePage();

    const projects = useProjects();
    const services = useServices();

    // Read category from URL
    const requestedCategory =
        new URLSearchParams(url.split('?')[1] ?? '')
            .get('category') ?? 'all';

    const initialFilter = services.some(
        (service) => service.id === requestedCategory,
    )
        ? requestedCategory
        : 'all';

    const [filter, setFilter] = useState(initialFilter);

    const [selectedProject, setSelectedProject] =
        useState<Project | null>(null);

    // Keep filters synchronized with browser navigation.
    useEffect(() => {
        setFilter(initialFilter);
    }, [initialFilter]);

    const list = projects.filter(
        (project) =>
            filter === 'all' || project.cats.includes(filter),
    );

    return (
        <Section>
            <Chips
                label={page.title}
                value={filter}
                onChange={setFilter}
                options={[
                    ['all', __('common.all')],
                    ...services.map(
                        (service): [string, string] => [
                            service.id,
                            service.title,
                        ],
                    ),
                ]}
            />

            <div className="grid gap-6 md:grid-cols-3">
                {list.map((project) => (
                    <ProjectCard
                        key={project.id}
                        project={project}
                        onPreview={() => setSelectedProject(project)}
                    />
                ))}
            </div>

            {list.length === 0 && (
                <div className="py-16 text-center text-dim">
                    No projects found in this category.
                </div>
            )}

            <ProjectPreview
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
            />
        </Section>
    );
}

export function PostGrid({ page }: SectionProps) {
    const { __ } = useLang();
    const posts = usePosts();
    const { postCategories = [] } = useCollections();
    const [filter, setFilter] = useState('all');
    return (
        <Section>
            <Chips
                label={page.title}
                value={filter}
                onChange={setFilter}
                options={[
                    ['all', __('common.all')],
                    ...postCategories.map((c): [string, string] => [
                        c.id,
                        c.label,
                    ]),
                ]}
            />
            <div className="grid gap-6 md:grid-cols-3">
                {posts
                    .filter((p) => filter === 'all' || p.cat === filter)
                    .map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
            </div>
        </Section>
    );
}

type FilterKey = 'type' | 'mat' | 'sec';
type Filters = Record<FilterKey, string[]>;

/** Page numbers to show: first, last and the ones around the current page (0 = gap). */
const pageList = (current: number, pages: number): number[] => {
    const keep = new Set([1, pages, current - 1, current, current + 1]);
    const out: number[] = [];
    for (let n = 1; n <= pages; n++) {
        if (keep.has(n)) out.push(n);
        else if (out[out.length - 1] !== 0) out.push(0);
    }
    return out;
};

/** The address of one catalogue page: the server reads the filters and the page from it. */
const catalogueQuery = (f: Filters, page: number) => {
    const q = new URLSearchParams();
    (['type', 'mat', 'sec'] as const).forEach((k) =>
        f[k].forEach((v) => q.append(`${k}[]`, v)),
    );
    if (page > 1) q.set('page', String(page));
    const text = q.toString();
    return text ? `?${text}` : '';
};

/** The sign catalogue with its filters. Filtering and paging are done by the server. */
export function SignCatalogue({ page }: SectionProps) {
    const { __ } = useLang();
    const { url } = usePage();
    const path = url.split('?')[0];
    const signs = useSigns();
    const meta = useSignMeta();
    const info = useSignPage();
    const [f, setF] = useState<Filters>(info.filters);
    const top = useRef<HTMLDivElement>(null);
    const key = JSON.stringify(info.filters);
    // follow the address when it changes (back button, links)
    useEffect(() => setF(info.filters), [key]); // eslint-disable-line react-hooks/exhaustive-deps

    const visit = (next: Filters, n = 1) =>
        router.get(
            path + catalogueQuery(next, n),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                only: ['collections'],
            },
        );
    const toggle = (group: FilterKey, v: string) => {
        const next = {
            ...f,
            [group]: f[group].includes(v)
                ? f[group].filter((x) => x !== v)
                : [...f[group], v],
        };
        setF(next);
        visit(next);
    };
    const pageHref = (n: number) => path + catalogueQuery(info.filters, n);
    const scrollTop = () =>
        top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const linkClass =
        'inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] border-2 border-fg px-3 text-[15px] no-underline';
    const options = (terms: typeof meta.types) =>
        terms.map((t): [string, string] => [t.id, t.label]);
    const groups: Array<[FilterKey, string, Array<[string, string]>]> = [
        ['type', __('signs.page.type'), options(meta.types)],
        ['mat', __('signs.page.material'), options(meta.materials)],
        ['sec', __('signs.page.sector'), options(meta.sectors)],
    ];

    return (
        <Section>
            <div className="grid items-start gap-10 lg:grid-cols-[260px_1fr]">
                <aside
                    aria-label={page.title}
                    className="grid gap-7 rounded-[10px] border-2 border-fg p-6 lg:sticky lg:top-24"
                >
                    {groups.map(([key, legend, opts]) => (
                        <fieldset key={key} className="grid gap-2.5">
                            <legend className="mb-2.5 font-mono text-xs tracking-[.12em] text-dim uppercase rtl:font-arabic">
                                {legend}
                            </legend>
                            {opts.map(([v, label]) => (
                                <label
                                    key={v}
                                    className="flex min-h-7 cursor-pointer items-center gap-2.5 text-[15px]"
                                >
                                    <input
                                        type="checkbox"
                                        className="h-[18px] w-[18px] accent-orange"
                                        checked={f[key].includes(v)}
                                        onChange={() => toggle(key, v)}
                                    />
                                    {label}
                                </label>
                            ))}
                        </fieldset>
                    ))}
                </aside>
                <div ref={top} className="scroll-mt-24">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                        <Title level="panel">{__('signs.page.allSigns')}</Title>
                        <span
                            aria-live="polite"
                            className="font-mono text-[13px] text-dim rtl:font-arabic"
                        >
                            {__('signs.page.count', {
                                count: info.total,
                                total: info.all,
                            })}
                        </span>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5">
                        {signs.map((x) => (
                            <ProductCard key={x.code} sign={x} />
                        ))}
                    </div>
                    {info.last > 1 && (
                        <nav
                            aria-label={__('signs.page.pageLabel', {
                                current: info.current,
                                last: info.last,
                            })}
                            className="mt-10 flex flex-wrap items-center justify-center gap-2"
                        >
                            {info.current > 1 ? (
                                <Link
                                    href={pageHref(info.current - 1)}
                                    preserveState
                                    preserveScroll
                                    only={['collections']}
                                    onSuccess={scrollTop}
                                    className={linkClass}
                                >
                                    {__('signs.page.prev')}
                                </Link>
                            ) : (
                                <span
                                    aria-disabled="true"
                                    className={`${linkClass} cursor-not-allowed opacity-40`}
                                >
                                    {__('signs.page.prev')}
                                </span>
                            )}
                            {pageList(info.current, info.last).map((n, i) =>
                                n === 0 ? (
                                    <span
                                        key={`gap${i}`}
                                        aria-hidden="true"
                                        className="px-1 text-dim"
                                    >
                                        …
                                    </span>
                                ) : (
                                    <Link
                                        key={n}
                                        href={pageHref(n)}
                                        preserveState
                                        preserveScroll
                                        only={['collections']}
                                        onSuccess={scrollTop}
                                        aria-current={
                                            n === info.current
                                                ? 'page'
                                                : undefined
                                        }
                                        className={`${linkClass} ${n === info.current ? 'bg-fg text-surface' : ''}`}
                                    >
                                        {n}
                                    </Link>
                                ),
                            )}
                            {info.current < info.last ? (
                                <Link
                                    href={pageHref(info.current + 1)}
                                    preserveState
                                    preserveScroll
                                    only={['collections']}
                                    onSuccess={scrollTop}
                                    className={linkClass}
                                >
                                    {__('signs.page.next')}
                                </Link>
                            ) : (
                                <span
                                    aria-disabled="true"
                                    className={`${linkClass} cursor-not-allowed opacity-40`}
                                >
                                    {__('signs.page.next')}
                                </span>
                            )}
                        </nav>
                    )}
                </div>
            </div>
        </Section>
    );
}
