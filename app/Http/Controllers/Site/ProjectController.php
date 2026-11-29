<?php

namespace App\Http\Controllers\Site;

use App\Models\Project;
use App\Support\SiteContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class ProjectController extends SiteController
{
    public function show(Request $request): Response
    {
        $project = Project::query()->published()->with(['image', 'cover', 'gallery', 'services', 'client'])
            ->where('slug', $request->route('slug'))->first();

        if ($project === null) {
            return $this->notFound($request, '/projects');
        }

        return Inertia::render('project-detail', [
            'project' => [
                'id' => $project->slug,
                'title' => $project->tr('title'),
                'tag' => $project->tr('tag'),
                'summary' => $project->tr('summary'),
                'lead' => $project->tr('lead'),
                'image' => $project->image?->url(),
                'cover' => $project->cover?->url() ?? $project->image?->url(),
                'color' => $project->services->first()?->color,
                'facts' => $project->tr('facts', default: []),
                'story' => $project->tr('story', default: []),
                'resultsLabel' => $project->tr('results_label'),
                'resultsTitle' => $project->tr('results_title'),
                'results' => $project->tr('results', default: []),
                'gallery' => $project->gallery->map(fn ($media) => ['url' => $media->url(), 'alt' => $media->tr('alt')])->all(),
            ],
            'seo' => SiteContent::seo($project, [
                'title' => (string) $project->tr('title'),
                'description' => (string) $project->tr('summary'),
                'image' => $project->image?->url(),
            ]),
        ])->toResponse($request);
    }
}
