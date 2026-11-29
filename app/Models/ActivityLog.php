<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ActivityLog extends Model
{
    protected $guarded = ['id'];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Only changes made by a signed-in person are recorded (not seeding or public forms). */
    public static function record(string $action, Model $subject): void
    {
        if (! auth()->check()) {
            return;
        }

        static::create([
            'user_id' => auth()->id(),
            'action' => $action,
            'subject_type' => class_basename($subject),
            'subject_id' => $subject->getKey(),
            'subject_label' => mb_substr(method_exists($subject, 'activityLabel') ? $subject->activityLabel() : '#'.$subject->getKey(), 0, 190),
        ]);
    }
}
