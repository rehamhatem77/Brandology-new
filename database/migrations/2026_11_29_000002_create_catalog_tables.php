<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Categories, services, clients, testimonials, projects, blog posts and safety signs. */
return new class extends Migration
{
    public function up(): void
    {
        // One table for every grouping list; "type" says which list a row belongs to.
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('type', 30);
            $table->string('slug', 100);
            $table->string('color', 20)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['type', 'slug']);
        });
        $this->translations('category_translations', 'category_id', 'categories', function (Blueprint $table) {
            $table->string('name');
            $table->text('description')->nullable();
        });

        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('image_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('slug', 100)->unique();
            $table->string('icon', 20)->default('social');
            $table->string('color', 20)->default('orange');
            $table->string('card_style', 20)->default('orange');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
        $this->translations('service_translations', 'service_id', 'services', function (Blueprint $table) {
            $table->string('title');
            $table->text('summary')->nullable();
            $table->text('intro')->nullable();
            $table->json('features')->nullable();
            $table->json('deliverables')->nullable();
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
        $this->translations('faq_translations', 'faq_id', 'faqs', function (Blueprint $table) {
            $table->string('question', 500);
            $table->text('answer')->nullable();
        });

        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('logo_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('website')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
        $this->translations('client_translations', 'client_id', 'clients', function (Blueprint $table) {
            $table->string('name');
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
        $this->translations('testimonial_translations', 'testimonial_id', 'testimonials', function (Blueprint $table) {
            $table->text('quote');
            $table->string('author')->nullable();
        });

        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('image_id')->nullable()->constrained('media')->nullOnDelete();
            $table->foreignId('cover_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('slug', 120)->unique();
            $table->unsignedSmallInteger('year')->nullable();
            $table->string('status', 20)->default('published');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
            $table->index(['status', 'sort_order']);
        });
        $this->translations('project_translations', 'project_id', 'projects', function (Blueprint $table) {
            $table->string('title');
            $table->string('tag')->nullable();
            $table->text('summary')->nullable();
            // Case study (all optional)
            $table->text('lead')->nullable();
            $table->json('facts')->nullable();
            $table->json('story')->nullable();
            $table->string('results_label')->nullable();
            $table->string('results_title')->nullable();
            $table->json('results')->nullable();
        });
        Schema::create('project_service', function (Blueprint $table) {
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->primary(['project_id', 'service_id']);
        });
        // Gallery pictures of a project.
        Schema::create('media_project', function (Blueprint $table) {
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('media_id')->constrained('media')->cascadeOnDelete();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->primary(['project_id', 'media_id']);
        });

        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('image_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('slug', 150)->unique();
            $table->string('status', 20)->default('draft');
            $table->date('published_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'published_at']);
        });
        $this->translations('post_translations', 'post_id', 'posts', function (Blueprint $table) {
            $table->string('title');
            $table->text('excerpt')->nullable();
            $table->json('body')->nullable();
        });

        Schema::create('signs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('type_id')->constrained('categories')->restrictOnDelete();
            $table->foreignId('image_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('code', 20)->unique();
            $table->string('symbol', 30)->nullable();
            $table->json('sizes')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
        $this->translations('sign_translations', 'sign_id', 'signs', function (Blueprint $table) {
            $table->string('name');
            $table->text('usage')->nullable();
        });
        // Materials and sectors are categories too: one pivot per relation.
        foreach (['material_sign', 'sector_sign'] as $pivot) {
            Schema::create($pivot, function (Blueprint $table) {
                $table->foreignId('sign_id')->constrained()->cascadeOnDelete();
                $table->foreignId('category_id')->constrained()->cascadeOnDelete();
                $table->unsignedSmallInteger('sort_order')->default(0);
                $table->primary(['sign_id', 'category_id']);
            });
        }
    }

    public function down(): void
    {
        foreach ([
            'sector_sign', 'material_sign', 'sign_translations', 'signs', 'post_translations', 'posts',
            'media_project', 'project_service', 'project_translations', 'projects', 'testimonial_translations',
            'testimonials', 'client_translations', 'clients', 'faq_translations', 'faqs', 'service_translations',
            'services', 'category_translations', 'categories',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }

    /** A "<name>_translations" table: one row per record and language. */
    private function translations(string $table, string $foreignKey, string $parent, Closure $columns): void
    {
        Schema::create($table, function (Blueprint $blueprint) use ($foreignKey, $parent, $columns) {
            $blueprint->id();
            $blueprint->foreignId($foreignKey)->constrained($parent)->cascadeOnDelete();
            $blueprint->string('locale', 5);
            $columns($blueprint);
            $blueprint->unique([$foreignKey, 'locale']);
        });
    }
};
