<?php

namespace App\Models\Concerns;

use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Model;

/**
 * Writes who created, changed or deleted a record to the activity log.
 *
 * @mixin Model
 */
trait LogsActivity
{
    public static function bootLogsActivity(): void
    {
        foreach (['created', 'updated', 'deleted'] as $event) {
            static::registerModelEvent($event, fn (Model $model) => ActivityLog::record($event, $model));
        }
    }

    /** What the log calls the record. Models with a title override this. */
    public function activityLabel(): string
    {
        return (string) ($this->getAttribute('slug') ?? '#'.$this->getKey());
    }
}
