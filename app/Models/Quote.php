<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property CarbonImmutable|null $needed_by
 */
class Quote extends Model
{
    public const STATUSES = ['new', 'in_progress', 'quoted', 'won', 'lost'];

    protected $guarded = ['id'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'needed_by' => 'date:Y-m-d',
            'wants_installation' => 'boolean',
            'wants_survey' => 'boolean',
            'read_at' => 'datetime',
        ];
    }

    /** @return HasMany<QuoteItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(QuoteItem::class);
    }

    /** @return BelongsTo<User, $this> */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /** A new reference number such as BRD-261129-4821. */
    public static function newReference(): string
    {
        do {
            $reference = 'BRD-'.now()->format('ymd').'-'.random_int(1000, 9999);
        } while (static::where('reference', $reference)->exists());

        return $reference;
    }
}
