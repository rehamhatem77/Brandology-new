<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\ServiceRequest;
use App\Models\Category;
use App\Models\Service;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ServiceController extends ResourceController
{
    protected string $name = 'services';

    protected string $model = Service::class;

    protected string $request = ServiceRequest::class;

    protected bool $seo = true;

    protected array $searchColumns = ['slug'];

    public function fields(?Model $record = null): array
    {
        return [
            F::text('title', extra: ['required' => true]),
            F::text('summary', 'textarea'),
            F::text('intro', 'textarea'),
            F::text('features', 'list'),
            F::text('deliverables', 'list'),
            F::make('faqs', 'repeater', ['fields' => [
                F::make('question_en'), F::make('answer_en', 'textarea'),
                F::make('question_ar'), F::make('answer_ar', 'textarea'),
            ]]),
            F::make('slug', 'slug', ['required' => true]),
            F::make('category_id', 'select', ['options' => $this->categoryOptions('service')]),
            F::make('image_id', 'media'),
            F::make('icon', 'select', ['required' => true, 'default' => 'social', 'options' => F::choices(Service::ICONS)]),
            F::make('color', 'select', ['required' => true, 'default' => 'orange', 'options' => F::choices(Service::COLORS)]),
            F::make('card_style', 'select', ['required' => true, 'default' => 'orange', 'options' => F::choices(Service::CARD_STYLES)]),
            $this->sortField(),
            $this->activeField(),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'image', 'type' => 'image'],
            ['key' => 'title', 'type' => 'text'],
            ['key' => 'category', 'type' => 'text'],
            ['key' => 'sort_order', 'type' => 'text'],
            ['key' => 'is_active', 'type' => 'bool'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var Service $record */
        return [
            'image' => $record->image?->url(),
            'title' => $record->tr('title'),
            'category' => $record->category?->tr('name'),
            'sort_order' => $record->sort_order,
            'is_active' => $record->is_active,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return Service::query()->with(['image', 'category', 'faqs'])->orderBy('sort_order')->orderBy('id');
    }

    protected function value(Model $record, string $name): mixed
    {
        /** @var Service $record */
        if ($name !== 'faqs') {
            return parent::value($record, $name);
        }

        return $record->faqs->map(fn ($faq) => [
            'question_en' => $faq->translations->firstWhere('locale', 'en')?->getAttribute('question'),
            'answer_en' => $faq->translations->firstWhere('locale', 'en')?->getAttribute('answer'),
            'question_ar' => $faq->translations->firstWhere('locale', 'ar')?->getAttribute('question'),
            'answer_ar' => $faq->translations->firstWhere('locale', 'ar')?->getAttribute('answer'),
        ])->all();
    }

    protected function relationFields(): array
    {
        return ['faqs'];
    }

    protected function relations(Model $record, array $related): void
    {
        /** @var Service $record */
        if (! array_key_exists('faqs', $related)) {
            return;
        }

        DB::transaction(function () use ($record, $related) {
            $record->faqs()->delete();

            foreach ($related['faqs'] as $i => $row) {
                $record->faqs()->create(['sort_order' => $i + 1])->syncTranslations([
                    'en' => ['question' => $row['question_en'] ?? $row['question_ar'] ?? '', 'answer' => $row['answer_en'] ?? null],
                    'ar' => ['question' => $row['question_ar'] ?? '', 'answer' => $row['answer_ar'] ?? null],
                ]);
            }
        });
    }

    /** @return list<array{value: int|string, label: string}> */
    private function categoryOptions(string $type): array
    {
        return F::options(Category::query()->ofType($type)->get()->mapWithKeys(fn (Category $c) => [$c->id => (string) $c->tr('name')]));
    }
}
