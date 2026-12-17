<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Extra pictures of a safety sign, shown in the gallery of its detail page. */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('media_sign')) {
            return;
        }

        Schema::create('media_sign', function (Blueprint $table) {
            $table->foreignId('sign_id')->constrained()->cascadeOnDelete();
            $table->foreignId('media_id')->constrained('media')->cascadeOnDelete();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->primary(['sign_id', 'media_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media_sign');
    }
};
