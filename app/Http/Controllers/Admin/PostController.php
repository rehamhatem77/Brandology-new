<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\PostRequest;
use App\Models\Category;
use App\Models\Post;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class PostController extends ResourceController
{
    protected string $name = 'posts';

    protected string $model = Post::class;

    protected string $request = PostRequest::class;

    protected bool $seo = true;

    protected array $searchColumns = ['slug'];

    public function fields(?Model $record = null): array
    {
        return [
            F::text('title', extra: ['required' => true]),
            F::text('excerpt', 'textarea'),
            F::text('body', 'blocks'),
            F::make('slug', 'slug', ['required' => true]),
            F::make('status', 'select', ['required' => true, 'default' => 'draft', 'options' => F::choices(['draft', 'published'])]),
            F::make('published_at', 'date', ['default' => now()->format('Y-m-d')]),
            F::make('category_id', 'select', ['label' => 'category', 'required' => true, 'options' => $this->categoryOptions('post')]),
            F::make('image_id', 'media'),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'image', 'type' => 'image'],
            ['key' => 'title', 'type' => 'text'],
            ['key' => 'category', 'type' => 'text'],
            ['key' => 'author', 'type' => 'text'],
            ['key' => 'published_at', 'type' => 'text'],
            ['key' => 'status', 'type' => 'status'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var Post $record */
        return [
            'image' => $record->image?->url(),
            'title' => $record->tr('title'),
            'category' => $record->category?->tr('name'),
            'author' => $record->author?->name,
            'published_at' => $record->published_at?->format('Y-m-d'),
            'status' => $record->status,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return Post::query()->with(['image', 'category', 'author'])->orderByDesc('published_at')->orderByDesc('id');
    }

    protected function extraAttributes(Request $request, Model $record): array
    {
        return $record->exists ? [] : ['author_id' => $request->user()?->id];
    }

    /** @return list<array{value: int|string, label: string}> */
    private function categoryOptions(string $type): array
    {
        return F::options(Category::query()->ofType($type)->get()->mapWithKeys(fn (Category $c) => [$c->id => (string) $c->tr('name')]));
    }
}
