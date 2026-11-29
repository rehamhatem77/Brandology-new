import { Icon } from '@/components/site/ui';
import { useSite } from '@/lib/site/content';

const NETWORKS = [
    ['facebook', 'Facebook', Icon.Facebook],
    ['instagram', 'Instagram', Icon.Instagram],
    ['linkedin', 'LinkedIn', Icon.LinkedIn],
] as const;

/** Links to the social pages that have an address in the settings. */
export default function SocialLinks({
    className = 'mt-5',
    rounded = 'rounded-full hover:bg-orange hover:text-black',
}: {
    className?: string;
    rounded?: string;
}) {
    const { social } = useSite().settings;

    return (
        <div className={`flex gap-2.5 ${className}`}>
            {NETWORKS.map(([key, name, Mark]) =>
                social[key] ? (
                    <a
                        key={key}
                        className={`grid h-11 w-11 place-items-center border border-ink-2 transition-colors hover:border-orange ${rounded}`}
                        href={social[key]}
                        target="_blank"
                        rel="noopener"
                        aria-label={name}
                    >
                        <Mark />
                    </a>
                ) : null,
            )}
        </div>
    );
}
