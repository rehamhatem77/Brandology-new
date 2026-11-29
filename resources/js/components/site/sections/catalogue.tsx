import { useState } from 'react';
import { PostCard, ProductCard, ProjectCard } from '@/components/site/Cards';
import Title from '@/components/site/Typography';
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
    const [filter, setFilter] = useState('all');
    const projects = useProjects();
    const services = useServices();
    const list = projects.filter(
        (x) => filter === 'all' || x.cats.includes(filter),
    );
    return (
        <Section>
            <Chips
                label={page.title}
                value={filter}
                onChange={setFilter}
                options={[
                    ['all', __('common.all')],
                    ...services.map((s): [string, string] => [s.id, s.title]),
                ]}
            />
            <div className="grid gap-6 md:grid-cols-3">
                {list.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                ))}
            </div>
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

/** The sign catalogue with its filters. */
export function SignCatalogue({ page }: SectionProps) {
    const { __ } = useLang();
    const signs = useSigns();
    const meta = useSignMeta();
    const [f, setF] = useState<Record<FilterKey, string[]>>({
        type: [],
        mat: [],
        sec: [],
    });
    const toggle = (group: FilterKey, v: string) =>
        setF((prev) => ({
            ...prev,
            [group]: prev[group].includes(v)
                ? prev[group].filter((x) => x !== v)
                : [...prev[group], v],
        }));
    const list = signs.filter(
        (x) =>
            (!f.type.length || f.type.includes(x.type)) &&
            (!f.mat.length || f.mat.some((m) => x.mats.includes(m))) &&
            (!f.sec.length || f.sec.some((k) => x.sec.includes(k))),
    );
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
                <div>
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                        <Title level="panel">{__('signs.page.allSigns')}</Title>
                        <span
                            aria-live="polite"
                            className="font-mono text-[13px] text-dim rtl:font-arabic"
                        >
                            {__('signs.page.count', {
                                count: list.length,
                                total: signs.length,
                            })}
                        </span>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5">
                        {list.map((x) => (
                            <ProductCard key={x.code} sign={x} />
                        ))}
                    </div>
                </div>
            </div>
        </Section>
    );
}
