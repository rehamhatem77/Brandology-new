<?php

namespace App\Support;

use App\Models\Testimonial;
use App\Support\Field as F;

/**
 * The library of page sections (like theme blocks). Each type lists:
 *  - content: wording, one value per language
 *  - settings: pictures, links and limits shared by every language
 *  - needs: the collections the public page must load to draw it
 * The React drawing of each type is in resources/js/components/site/sections.
 */
class SectionTypes
{
    /** @return array<string, array{content: array<array-key, array<string, mixed>>, settings: array<array-key, array<string, mixed>>, needs: array<array-key, string>}> */
    public static function all(): array
    {
        $head = [F::make('eyebrow'), F::make('title')];
        $headline = [F::make('h1a'), F::make('h1b'), F::make('h1c')];
        $cards = F::make('items', 'repeater', ['fields' => [F::make('tag'), F::make('title'), F::make('text', 'textarea')]]);
        $limit = F::make('limit', 'number', ['default' => 3]);
        $image = F::make('image', 'media');

        $type = fn (array $content = [], array $settings = [], array $needs = []) => compact('content', 'settings', 'needs');

        return [
            'home_hero' => $type(
                [F::make('eyebrow'), ...$headline, F::make('lead', 'textarea'), F::make('cta1'), F::make('cta2'), F::make('ring')],
                [F::make('cta1_url', 'link'), F::make('cta2_url', 'link')],
            ),
            'page_hero' => $type(
                [F::make('eyebrow'), ...$headline, F::make('lead', 'textarea')],
                [$image, F::make('show_buttons', 'toggle')],
            ),
            'stats' => $type([
                F::make('items', 'repeater', ['fields' => [F::make('value'), F::make('label')]]),
            ]),
            'straps' => $type([F::make('top', 'list'), F::make('bottom', 'list')]),
            'about_intro' => $type(
                [...$head, F::make('text', 'list'), F::make('cta'), F::make('cta2'), F::make('note'), F::make('captions', 'list')],
                [F::make('images', 'gallery'), F::make('cta_url', 'link'), F::make('cta2_url', 'link')],
            ),
            'service_fan' => $type([...$head, F::make('lead', 'textarea')]),
            'featured_projects' => $type([...$head, F::make('button')], [$limit], ['projects']),
            'safety_showcase' => $type(
                [
                    ...$head, F::make('lead', 'textarea'), F::make('materials', 'list'), F::make('button1'), F::make('button2'), F::make('badge'),
                    F::make('sectors', 'repeater', ['fields' => [F::make('title'), F::make('text', 'textarea')]]),
                ],
                [$image, F::make('button1_url', 'link'), F::make('button2_url', 'link')],
            ),
            'clients_preview' => $type([...$head, F::make('link')], [$limit], ['clients']),
            'reasons' => $type([...$head, $cards]),
            'latest_posts' => $type([...$head, F::make('button')], [$limit], ['posts']),
            'story' => $type([...$head, F::make('text', 'textarea')], [$image]),
            'values' => $type([...$head, $cards]),
            'timeline' => $type([
                ...$head, F::make('lead', 'textarea'),
                F::make('items', 'repeater', ['fields' => [F::make('year'), F::make('title'), F::make('text', 'textarea')]]),
            ]),
            'team' => $type(
                [...$head, F::make('items', 'repeater', ['fields' => [F::make('role'), F::make('sub')]])],
                [F::make('images', 'gallery')],
            ),
            'service_list' => $type(),
            'process' => $type([
                ...$head,
                F::make('steps', 'repeater', ['fields' => [F::make('title'), F::make('text', 'textarea')]]),
            ]),
            'project_grid' => $type([], [], ['projects']),
            'sign_catalogue' => $type([], [], ['signCatalogue']),
            'promo_dark' => $type(
                [...$head, F::make('lead', 'textarea'), F::make('button'), F::make('badge')],
                [$image, F::make('url', 'link')],
            ),
            'client_wall' => $type([F::make('note', 'textarea')], [], ['clients']),
            'testimonial' => $type(
                [F::make('eyebrow')],
                [F::make('testimonial_id', 'select', ['options' => self::testimonials()])],
                ['testimonials'],
            ),
            'post_grid' => $type([], [], ['posts']),
            'contact_form' => $type([F::make('hello'), F::make('map_label')], [F::make('map', 'media')]),
            'quote_builder' => $type([F::make('how'), F::make('steps', 'list')], [], ['signs']),
            'rich_text' => $type([...$head, F::make('body', 'blocks')]),
            'cta' => $type([F::make('title'), F::make('button')], [F::make('url', 'link')]),
        ];
    }

    /** @return array{content: array<array-key, array<string, mixed>>, settings: array<array-key, array<string, mixed>>, needs: array<array-key, string>}|null */
    public static function find(string $type): ?array
    {
        return self::all()[$type] ?? null;
    }

    /** @return array<array-key, array{value: int, label: string}> */
    private static function testimonials(): array
    {
        return Testimonial::query()->orderBy('sort_order')->get()
            ->map(fn (Testimonial $t) => [
                'value' => $t->id,
                'label' => (string) $t->tr('author') ?: mb_substr((string) $t->tr('quote'), 0, 60),
            ])->all();
    }
}
