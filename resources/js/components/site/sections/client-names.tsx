import { Reveal } from '@/components/site/ui';
import type { ClientGroup } from '@/types/site';

/** Clients grouped by sector. A client with a logo shows it instead of the name. */
export default function ClientNames({
    groups,
    rounded,
}: {
    groups: ClientGroup[];
    rounded: string;
}) {
    const tile = `grid h-[84px] place-items-center border border-line p-2 text-center font-display text-base font-extrabold text-grey-400 transition hover:border-orange hover:text-fg ${rounded}`;
    return (
        <div className="grid gap-10">
            {groups.map((group) => (
                <Reveal key={group.id}>
                    <h4 className="mb-4 border-b border-line pb-2.5 font-mono text-[13px] font-medium tracking-[.12em] text-dim uppercase rtl:font-arabic">
                        {group.label}
                    </h4>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3">
                        {group.clients.map((client) => {
                            const inner = client.logo ? (
                                <img
                                    src={client.logo}
                                    alt={client.name}
                                    loading="lazy"
                                    className="max-h-14 max-w-full object-contain"
                                />
                            ) : (
                                client.name
                            );
                            return client.website ? (
                                <a
                                    key={client.name}
                                    href={client.website}
                                    target="_blank"
                                    rel="noopener"
                                    className={tile}
                                >
                                    {inner}
                                </a>
                            ) : (
                                <div key={client.name} className={tile}>
                                    {inner}
                                </div>
                            );
                        })}
                    </div>
                </Reveal>
            ))}
        </div>
    );
}
