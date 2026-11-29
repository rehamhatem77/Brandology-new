import Title from '@/components/site/Typography';
import type { Block } from '@/types/site';

/** One block of long text: a paragraph, a sub-heading or a bullet list. */
export default function ArticleBlock({
    block: [kind, value],
}: {
    block: Block;
}) {
    if (kind === 'h')
        return (
            <Title level="panel" className="mt-4">
                {value}
            </Title>
        );
    if (kind === 'ul')
        return (
            <ul className="grid list-disc gap-2 ps-6 marker:text-orange">
                {([] as string[]).concat(value).map((i) => (
                    <li key={i}>{i}</li>
                ))}
            </ul>
        );
    return <p>{value}</p>;
}
