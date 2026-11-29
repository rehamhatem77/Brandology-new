import type { PageData, PageSection } from '@/types/site';

/** Every section component receives its own content and the page it sits on. */
export interface SectionProps {
    section: PageSection;
    page: PageData;
}
