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
    const base = `group relative grid place-items-center overflow-hidden border border-line text-center font-display font-extrabold transition hover:border-orange ${rounded}`;
    // a name-only tile keeps its text; a logo tile is larger and shows the name over it on hover
    const textTile = `${base} h-[84px] p-2 text-base text-grey-400 hover:text-fg`;
    const logoTile = `${base} aspect-[4/3] bg-white focus-visible:border-orange`;
    return (
        <div className="grid gap-10">
            {groups.map((group) => (
                <Reveal key={group.id}>
                    <h4 className="mb-4 border-b border-line pb-2.5 font-mono text-[13px] font-medium tracking-[.12em] text-dim uppercase rtl:font-arabic">
                        {group.label}
                    </h4>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4">
                        {group.clients.map((client) => {
                            const tile = client.logo ? logoTile : textTile;
                            const inner = client.logo ? (
                                <>
                                    <img
                                        src={client.logo}
                                        alt={client.name}
                                        loading="lazy"
                                        className="h-full w-full object-contain p-1"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-0 grid place-items-center bg-black/85 p-4 text-lg leading-tight font-extrabold text-white uppercase opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 rtl:font-arabic rtl:normal-case"
                                    >
                                        {client.name}
                                    </span>
                                </>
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
                                <div
                                    key={client.name}
                                    tabIndex={client.logo ? 0 : undefined}
                                    className={tile}
                                >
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
