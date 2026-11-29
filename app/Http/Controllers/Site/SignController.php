<?php

namespace App\Http\Controllers\Site;

use App\Models\Sign;
use App\Support\SiteContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class SignController extends SiteController
{
    public function show(Request $request): Response
    {
        $sign = Sign::query()->with('image')->where('is_active', true)
            ->whereRaw('upper(code) = ?', [mb_strtoupper((string) $request->route('code'))])->first();

        if ($sign === null) {
            return $this->notFound($request, '/safety-signs');
        }

        return Inertia::render('sign-detail', [
            'code' => $sign->code,
            'collections' => SiteContent::collections(['signs']),
            'seo' => SiteContent::seo($sign, [
                'title' => $sign->code.' '.$sign->tr('name'),
                'description' => (string) $sign->tr('usage'),
                'image' => $sign->image?->url(),
            ]),
        ])->toResponse($request);
    }
}
