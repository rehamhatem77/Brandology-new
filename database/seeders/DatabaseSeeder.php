<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** Run "php artisan db:seed" as often as you like: existing records are left alone. */
    public function run(): void
    {
        $this->call([
            SystemSeeder::class,
            ContentSeeder::class,
        ]);
    }
}
