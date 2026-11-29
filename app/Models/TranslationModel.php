<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Base of every "<name>_translations" row. */
abstract class TranslationModel extends Model
{
    public $timestamps = false;

    protected $guarded = ['id'];
}
