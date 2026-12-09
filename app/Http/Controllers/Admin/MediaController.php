<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreMediaRequest;
use App\Http\Requests\Admin\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Inertia\Inertia;
use Inertia\Response;

/** The picture library. */
class MediaController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('admin/media/index', [
            'media' => MediaResource::collection($this->search($request)->paginate(24)->withQueryString()),
            'search' => (string) $request->query('search'),
        ]);
    }

    /** JSON list for the picture picker inside forms. */
    public function list(Request $request): AnonymousResourceCollection
    {
        return MediaResource::collection($this->search($request)->paginate(24));
    }

    public function store(StoreMediaRequest $request): JsonResponse|RedirectResponse
    {
        $created = [];

        foreach ($request->file('files', []) as $file) {
            $size = @getimagesize($file->getRealPath());

            $created[] = Media::query()->create([
                'disk' => 'public',
                'path' => $file->store('media/'.now()->format('Y/m'), 'public'),
                'file_name' => mb_substr($file->getClientOriginalName(), 0, 190),
                'mime_type' => $file->getMimeType(),
                'size' => $file->getSize(),
                'width' => $size[0] ?? null,
                'height' => $size[1] ?? null,
                'uploaded_by' => $request->user()?->id,
            ]);
        }

        if ($url = $request->validated('url')) {
            $created[] = Media::query()->create([
                'external_url' => $url,
                'file_name' => mb_substr(basename((string) parse_url($url, PHP_URL_PATH)) ?: 'picture', 0, 190),
                'uploaded_by' => $request->user()?->id,
            ]);
        }

        if ($request->expectsJson()) {
            return MediaResource::collection(collect($created))->response()->setStatusCode(201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return back();
    }

    public function update(UpdateMediaRequest $request, Media $media): RedirectResponse
    {
        $media->syncTranslations([
            'en' => ['alt' => $request->validated('alt.en')],
            'ar' => ['alt' => $request->validated('alt.ar')],
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return back();
    }

    public function destroy(Media $media): RedirectResponse
    {
        $media->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.deleted')]);

        return back();
    }

   
/** @return Builder<Media> */
private function search(Request $request): Builder
{
    $search = trim((string) $request->query('search'));

    return Media::query()
        ->latest('id')
        ->when($search !== '', function (Builder $query) use ($search) {
            $query->whereRaw(
                "file_name LIKE ? ESCAPE '\\\\'",
                ['%' . addcslashes($search, '%_\\') . '%']
            );
        });
}

}
