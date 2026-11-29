import { useForm } from '@inertiajs/react';
import type { ChangeEvent, FormEvent } from 'react';
import { useState } from 'react';
import SocialLinks from '@/components/Layout/Footer/SocialLinks';
import Field from '@/components/site/Field';
import Title from '@/components/site/Typography';
import { Button, Section } from '@/components/site/ui';
import { sized } from '@/Data/images';
import { useSite } from '@/lib/site/content';
import { useLang } from '@/lib/site/i18n';
import type { SectionProps } from './types';

/** Contact details beside the message form. Messages arrive in the dashboard inbox. */
export default function ContactForm({
    section: { content: c, settings: s },
}: SectionProps) {
    const { __, to } = useLang();
    const { settings, services } = useSite();
    const [sent, setSent] = useState(false);
    const form = useForm({
        name: '',
        company: '',
        email: '',
        phone: '',
        topic: services[0]?.id ?? 'multiple',
        message: '',
        website: '',
    });
    type Key = keyof typeof form.data;
    const bind = (key: Key) => ({
        value: form.data[key],
        error: form.errors[key],
        onChange: (e: ChangeEvent<HTMLInputElement>) =>
            form.setData(key, e.target.value),
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setSent(false);
        form.post(to('/contact'), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setSent(true);
            },
            onError: (errors) =>
                document.getElementById(Object.keys(errors)[0])?.focus(),
        });
    };

    return (
        <Section>
            <div className="grid overflow-hidden rounded-[10px] border-2 border-fg lg:grid-cols-[.9fr_1.1fr]">
                <div className="grid content-start gap-7 bg-black p-7 text-white sm:p-12">
                    <Title level="panel">{c.hello}</Title>
                    <dl className="grid gap-5">
                        {[
                            [__('contact.office'), settings.address],
                            [__('contact.phone'), settings.phone, true],
                            [__('contact.email'), settings.email],
                            [__('contact.hours'), settings.hoursLong],
                        ].map(([k, v, ltr]) => (
                            <div key={String(k)}>
                                <dt className="mb-1 font-mono text-xs tracking-[.12em] text-orange uppercase rtl:font-arabic">
                                    {k}
                                </dt>
                                <dd
                                    className="text-[17px]"
                                    dir={ltr ? 'ltr' : undefined}
                                    style={
                                        ltr ? { textAlign: 'start' } : undefined
                                    }
                                >
                                    {v}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    <SocialLinks
                        className=""
                        rounded="rounded-[10px] hover:text-orange"
                    />
                </div>
                <form
                    noValidate
                    onSubmit={submit}
                    className="grid gap-5 bg-surface p-7 sm:p-12"
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            id="name"
                            label={__('contact.name')}
                            autoComplete="name"
                            {...bind('name')}
                        />
                        <Field
                            id="company"
                            label={__('contact.company')}
                            autoComplete="organization"
                            {...bind('company')}
                        />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            id="email"
                            type="email"
                            dir="ltr"
                            label={__('contact.email')}
                            autoComplete="email"
                            {...bind('email')}
                        />
                        <Field
                            id="phone"
                            type="tel"
                            dir="ltr"
                            label={__('contact.phone')}
                            autoComplete="tel"
                            {...bind('phone')}
                        />
                    </div>
                    <Field
                        id="topic"
                        as="select"
                        label={__('contact.service')}
                        {...bind('topic')}
                    >
                        {services.map((service) => (
                            <option key={service.id} value={service.id}>
                                {service.title}
                            </option>
                        ))}
                        <option value="site_survey">
                            {__('contact.topics.site_survey')}
                        </option>
                        <option value="multiple">
                            {__('contact.topics.multiple')}
                        </option>
                    </Field>
                    <Field
                        id="message"
                        as="textarea"
                        rows={5}
                        label={__('contact.message')}
                        {...bind('message')}
                    />
                    {/* left empty by people; robots fill it in */}
                    <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        className="sr-only"
                        value={form.data.website}
                        onChange={(e) =>
                            form.setData('website', e.target.value)
                        }
                    />
                    <Button
                        type="submit"
                        arrow
                        disabled={form.processing}
                        className="justify-self-start"
                    >
                        {__('contact.send')}
                    </Button>
                    {sent && (
                        <p
                            role="status"
                            className="border-s-4 border-green bg-surface2 px-4 py-3.5 text-[15px]"
                        >
                            {__('contact.ok')}
                        </p>
                    )}
                </form>
            </div>
            {s.map && (
                <div
                    className="mt-12 grid aspect-[21/8] place-items-center rounded-[10px] bg-ink bg-cover bg-center grayscale"
                    style={{
                        backgroundImage: `url(${sized(s.map, 1400, 540)})`,
                    }}
                >
                    <span className="bg-orange px-3.5 py-2.5 font-mono text-sm font-bold text-black rtl:font-arabic">
                        {c.map_label}
                    </span>
                </div>
            )}
        </Section>
    );
}
