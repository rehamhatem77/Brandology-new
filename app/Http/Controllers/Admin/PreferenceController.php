<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PreferencesRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Cookie;

/** Saves the signed-in person's dashboard language and light / dark choice. */
class PreferenceController extends Controller
{
    public function update(PreferencesRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $request->user()?->update($data);

        // The cookies keep the choice on the sign-in screen after signing out.
        if (isset($data['locale'])) {
            Cookie::queue(Cookie::forever('brd_locale', $data['locale']));
        }

        if (isset($data['theme'])) {
            Cookie::queue(Cookie::forever('appearance', $data['theme'], httpOnly: false));
        }

        return back();
    }
}
