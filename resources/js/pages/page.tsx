import SECTIONS from '@/components/site/sections';
import type { PageData } from '@/types/site';

/** Any page built from sections: draws them in the order set in the dashboard. */
export default function Page({ page }: { page: PageData }) {
    return (
        <>
            {page.sections.map((section) => {
                const Section = SECTIONS[section.type];
                return Section ? (
                    <Section key={section.id} section={section} page={page} />
                ) : null;
            })}
        </>
    );
}
