import { Form, Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { CONTROL, PILL } from '@/components/admin/ui';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useInitials } from '@/hooks/use-initials';
import { useT } from '@/lib/admin/i18n';

export default function Profile() {
    const t = useT();
    const user = usePage().props.auth.user!;
    const initials = useInitials();
    const [preview, setPreview] = useState<string | null>(null);
    const [removed, setRemoved] = useState(false);

    return (
        <>
            <Head title={t('profile.tabs.profile')} />

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title={t('profile.tabs.profile')}
                    description={t('profile.profile_help')}
                />

                <Form
                    {...ProfileController.update.form()}
                    options={{ preserveScroll: true }}
                    onSuccess={() => {
                        setPreview(null);
                        setRemoved(false);
                    }}
                    className="space-y-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="flex flex-wrap items-center gap-4">
                                <Avatar className="size-20 border-4 border-orange">
                                    <AvatarImage
                                        src={
                                            removed
                                                ? undefined
                                                : (preview ??
                                                  user.avatar ??
                                                  undefined)
                                        }
                                        alt=""
                                        className="object-cover"
                                    />
                                    <AvatarFallback className="bg-yellow text-xl font-black text-black">
                                        {initials(user.name)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="grid gap-2">
                                    <Label htmlFor="avatar">
                                        {t('fields.avatar')}
                                    </Label>
                                    <input
                                        id="avatar"
                                        name="avatar"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="text-sm file:me-3 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:font-bold file:text-white dark:file:bg-orange dark:file:text-black"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            setPreview(
                                                file
                                                    ? URL.createObjectURL(file)
                                                    : null,
                                            );
                                            setRemoved(false);
                                        }}
                                    />
                                    {user.avatar && (
                                        <label className="flex items-center gap-2 text-sm">
                                            <input
                                                type="checkbox"
                                                name="remove_avatar"
                                                value="1"
                                                className="accent-orange"
                                                checked={removed}
                                                onChange={(e) =>
                                                    setRemoved(e.target.checked)
                                                }
                                            />
                                            {t('profile.remove_avatar')}
                                        </label>
                                    )}
                                    <InputError message={errors.avatar} />
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                {(
                                    [
                                        ['name', 'text', 'name', user.name],
                                        [
                                            'email',
                                            'email',
                                            'username',
                                            user.email,
                                        ],
                                        [
                                            'job_title',
                                            'text',
                                            'organization-title',
                                            user.job_title,
                                        ],
                                        ['phone', 'tel', 'tel', user.phone],
                                    ] as const
                                ).map(([name, type, complete, value]) => (
                                    <div key={name} className="grid gap-2">
                                        <Label htmlFor={name}>
                                            {t(`fields.${name}`)}
                                        </Label>
                                        <input
                                            id={name}
                                            name={name}
                                            type={type}
                                            dir={
                                                type === 'text'
                                                    ? undefined
                                                    : 'ltr'
                                            }
                                            className={CONTROL}
                                            defaultValue={value ?? ''}
                                            required={
                                                name === 'name' ||
                                                name === 'email'
                                            }
                                            autoComplete={complete}
                                        />
                                        <InputError message={errors[name]} />
                                    </div>
                                ))}
                            </div>

                            <Button
                                className={PILL}
                                disabled={processing}
                                data-test="update-profile-button"
                            >
                                {t('actions.save')}
                            </Button>
                        </>
                    )}
                </Form>
            </div>

            <div className="space-y-3">
                <Heading
                    variant="small"
                    title={t('fields.locale')}
                    description={t('profile.language_help')}
                />
                <div className="flex gap-2">
                    {(
                        [
                            ['en', 'English'],
                            ['ar', 'العربية'],
                        ] as const
                    ).map(([code, label]) => (
                        <Button
                            key={code}
                            type="button"
                            lang={code}
                            variant={
                                user.locale === code ? 'default' : 'outline'
                            }
                            className={PILL}
                            aria-pressed={user.locale === code}
                            onClick={() =>
                                router.patch(
                                    '/preferences',
                                    { locale: code },
                                    { preserveScroll: true },
                                )
                            }
                        >
                            {label}
                        </Button>
                    ))}
                </div>
            </div>

            <DeleteUser />
        </>
    );
}
