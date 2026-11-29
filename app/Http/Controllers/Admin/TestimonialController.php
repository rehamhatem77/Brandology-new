<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\TestimonialRequest;
use App\Models\Client;
use App\Models\Testimonial;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class TestimonialController extends ResourceController
{
    protected string $name = 'testimonials';

    protected string $model = Testimonial::class;

    protected string $request = TestimonialRequest::class;

    protected array $searchTranslations = ['quote', 'author'];

    public function fields(?Model $record = null): array
    {
        return [
            F::text('quote', 'textarea', ['required' => true]),
            F::text('author'),
            F::make('client_id', 'select', ['label' => 'client', 'options' => F::options(
                Client::query()->orderBy('sort_order')->get()->mapWithKeys(fn (Client $c) => [$c->id => (string) $c->tr('name')]),
            )]),
            $this->sortField(),
            $this->activeField(),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'quote', 'type' => 'text'],
            ['key' => 'author', 'type' => 'text'],
            ['key' => 'is_active', 'type' => 'bool'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var Testimonial $record */
        return [
            'quote' => str($record->tr('quote'))->limit(90)->toString(),
            'author' => $record->tr('author'),
            'is_active' => $record->is_active,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return Testimonial::query()->orderBy('sort_order')->orderBy('id');
    }
}
