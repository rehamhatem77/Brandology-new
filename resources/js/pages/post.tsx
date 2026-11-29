import ArticleBlock from '@/components/site/ArticleBlock';
import { usePosts } from '@/lib/site/content';
import { PostCard } from '@/components/site/Cards';
import {
    Button,
    CtaBand,
    PageHero,
    NotFound,
    Section,
    SectionHead,
    Tag,
} from '@/components/site/ui';
import { sized } from '@/Data/images';
import { useLang } from '@/lib/site/i18n';
import { useQuote } from '@/lib/site/quote';

/** /blog/{id} */
export default function Post({ id }: { id: string }) {
    const { __, date } = useLang();
    const { toast } = useQuote();
    const posts = usePosts();
    const b = __<Record<string, string>>('blog.page');
    const p = posts.find((x) => x.id === id);
    if (!p) return <NotFound back="/blog" />;

    const mins = Math.max(
        2,
        Math.round(p.body.flat(2).join(' ').split(/\s+/).length / 180),
    );
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(location.href);
            toast(b.copied);
        } catch {
            toast(location.href);
        }
    };

    return (
        <>
            <PageHero
                compact
                crumbs={[
                    [__('nav.home'), '/'],
                    [__('nav.blog'), '/blog'],
                ]}
                tag={<Tag color={p.color}>{p.category}</Tag>}
                title={p.title}
                lead={p.excerpt}
                actions={null}
                visual={
                    <img
                        src={sized(p.img, 1040, 1040)}
                        alt=""
                        className="h-full w-full rounded-[64px_18px_64px_18px] object-cover"
                    />
                }
            >
                <p className="font-mono text-[13px] text-grey-400 rtl:font-arabic">
                    <time dateTime={p.date}>{date(p.date)}</time> ·{' '}
                    {__('blog.page.minRead', { count: mins })}
                </p>
            </PageHero>
            <Section>
                <article className="mx-auto grid max-w-[720px] gap-[22px] text-lg leading-[1.75]">
                    {p.body.map((blk, i) => (
                        <ArticleBlock key={i} block={blk} />
                    ))}
                    <Button
                        variant="outline"
                        className="mt-4 justify-self-start"
                        onClick={copy}
                    >
                        {b.copy}
                    </Button>
                </article>
            </Section>
            <Section tone="paper">
                <SectionHead eyebrow={b.more} />
                <div className="grid gap-6 md:grid-cols-3">
                    {posts
                        .filter((x) => x.id !== p.id)
                        .slice(0, 3)
                        .map((x) => (
                            <PostCard key={x.id} post={x} compact />
                        ))}
                </div>
            </Section>
            <CtaBand title={b.ctaTitle} btn={b.ctaBtn} />
        </>
    );
}
