<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\Media;
use App\Models\User;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        // The picture is only ever set by uploading one here, never by naming a library id.
        $request->user()->fill($request->safe()->only(['name', 'email', 'phone', 'job_title']));

        if ($file = $request->file('avatar')) {
            $request->user()->avatar_media_id = Media::query()->create([
                'disk' => 'public',
                'path' => $file->store('avatars', 'public'),
                'file_name' => mb_substr($file->getClientOriginalName(), 0, 190),
                'mime_type' => $file->getMimeType(),
                'size' => $file->getSize(),
                'uploaded_by' => $request->user()->id,
            ])->id;
        } elseif ($request->boolean('remove_avatar')) {
            $request->user()->avatar_media_id = null;
        }

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.edit');
    }

    /**
     * Delete the user's profile.
     */
    public function destroy(ProfileDeleteRequest $request): RedirectResponse
    {
        $user = $request->user();

        // The site always keeps one super administrator.
        if ($user->isSuperAdmin() && User::query()->where('role_id', $user->role_id)->where('is_active', true)->count() === 1) {
            Inertia::flash('toast', ['type' => 'error', 'message' => __('admin.messages.last_admin')]);

            return back();
        }

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
