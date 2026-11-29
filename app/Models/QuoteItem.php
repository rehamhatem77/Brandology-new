<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuoteItem extends Model
{
    public $timestamps = false;

    protected $guarded = ['id'];

    /** @return BelongsTo<Quote, $this> */
    public function quote(): BelongsTo
    {
        return $this->belongsTo(Quote::class);
    }

    /** @return BelongsTo<Service, $this> */
    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    /** @return BelongsTo<Sign, $this> */
    public function sign(): BelongsTo
    {
        return $this->belongsTo(Sign::class);
    }

    /** @return BelongsTo<Category, $this> */
    public function material(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'material_id');
    }
}
