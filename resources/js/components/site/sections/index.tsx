import type { ComponentType } from 'react';
import { PostGrid, ProjectGrid, ServiceList, SignCatalogue } from './catalogue';
import ContactForm from './contact-form';
import {
    ClientWall,
    Cta,
    Process,
    PromoDark,
    RichText,
    Story,
    Team,
    TestimonialBlock,
    Timeline,
    Values,
} from './content';
import { HomeHero, PageHeroSection } from './heroes';
import {
    AboutIntroSection,
    ClientsPreview,
    FeaturedProjects,
    LatestPosts,
    Reasons,
    SafetyShowcase,
    ServiceFanSection,
    Stats,
    StrapsSection,
} from './home';
import QuoteBuilder from './quote-builder';
import type { SectionProps } from './types';

/** Section type (app/Support/SectionTypes.php) -> the component that draws it. */
const SECTIONS: Record<string, ComponentType<SectionProps>> = {
    home_hero: HomeHero,
    page_hero: PageHeroSection,
    stats: Stats,
    straps: StrapsSection,
    about_intro: AboutIntroSection,
    service_fan: ServiceFanSection,
    featured_projects: FeaturedProjects,
    safety_showcase: SafetyShowcase,
    clients_preview: ClientsPreview,
    reasons: Reasons,
    latest_posts: LatestPosts,
    story: Story,
    values: Values,
    timeline: Timeline,
    team: Team,
    service_list: ServiceList,
    process: Process,
    project_grid: ProjectGrid,
    sign_catalogue: SignCatalogue,
    promo_dark: PromoDark,
    client_wall: ClientWall,
    testimonial: TestimonialBlock,
    post_grid: PostGrid,
    contact_form: ContactForm,
    quote_builder: QuoteBuilder,
    rich_text: RichText,
    cta: Cta,
};

export default SECTIONS;
