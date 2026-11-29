import type { ReactNode } from 'react';
import type { Service } from '@/types/site';

const SHAPE: Record<Service['icon'], string> = {
    social: 'rounded-full bg-blue text-white',
    web: 'rounded-[16px] bg-orange text-black',
    identity: 'rounded-[24px_6px] bg-signal text-black',
    print: 'rounded-[16px] bg-green text-white',
    signs: 'rounded-full bg-yellow text-black',
    photo: 'rounded-[6px_24px] bg-grey-200 text-black',
};

const PATH: Record<Service['icon'], ReactNode> = {
    social: <path d="M4 5h16v11H9l-5 4V5zM8 9h8M8 12h5" />,
    web: (
        <>
            <rect x="3" y="4" width="18" height="13" rx="1.5" />
            <path d="M8 21h8M12 17v4M9 8l-3 2.5L9 13M15 8l3 2.5-3 2.5" />
        </>
    ),
    identity: (
        <>
            <circle cx="9" cy="9" r="5" />
            <rect x="10" y="10" width="10" height="10" rx="1.5" />
        </>
    ),
    print: (
        <>
            <path d="M6 9V3h12v6M6 18H4v-7h16v7h-2" />
            <rect x="6" y="14" width="12" height="7" />
        </>
    ),
    signs: <path d="M12 3 22 20H2L12 3zM12 10v4M12 17v.5" />,
    photo: (
        <>
            <path d="M4 8h4l2-3h4l2 3h4v11H4V8z" />
            <circle cx="12" cy="13" r="3.5" />
        </>
    ),
};

/** The mark of a service: its icon with that icon's colour and shape. */
export default function ServiceIcon({ icon }: { icon: Service['icon'] }) {
    return (
        <span
            className={`grid h-[72px] w-[72px] place-items-center ${SHAPE[icon] ?? SHAPE.social}`}
        >
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[34px] w-[34px]"
                aria-hidden="true"
            >
                {PATH[icon] ?? PATH.social}
            </svg>
        </span>
    );
}
