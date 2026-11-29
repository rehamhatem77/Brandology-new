export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string | null;
    avatar_media_id?: number | null;
    email_verified_at: string | null;
    phone?: string | null;
    job_title?: string | null;
    locale?: 'en' | 'ar';
    theme?: 'light' | 'dark' | 'system';
    role?: string | null;
    permissions?: string[];
    [key: string]: unknown;
};

export type Auth = {
    user: User | null;
};
