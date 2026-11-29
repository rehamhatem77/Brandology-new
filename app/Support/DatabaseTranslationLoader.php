<?php

namespace App\Support;

use App\Models\Translation;
use Illuminate\Contracts\Translation\Loader;
use Illuminate\Database\QueryException;
use Illuminate\Support\Arr;

/**
 * Makes __('group.key') read the "translations" table, so wording edited in the dashboard
 * applies everywhere. Lines from files (Laravel's own) remain as a base underneath.
 */
class DatabaseTranslationLoader implements Loader
{
    /** @var array<string, array<string, mixed>> */
    private static array $cache = [];

    public function __construct(private readonly Loader $files)
    {
        // a new application instance (each request or test) reads the database again
        self::$cache = [];
    }

    /** Forget what was read, after a translation changed. */
    public static function flush(): void
    {
        self::$cache = [];
        app('translator')->setLoaded([]);
    }

    /**
     * @param  string  $locale
     * @param  string  $group
     * @param  string|null  $namespace
     * @return array<array-key, mixed>
     */
    public function load($locale, $group, $namespace = null): array
    {
        $lines = $this->files->load($locale, $group, $namespace);

        if ($group === '*' || ($namespace !== null && $namespace !== '*')) {
            return $lines;
        }

        return array_replace_recursive($lines, $this->fromDatabase($locale, $group));
    }

    public function addNamespace($namespace, $hint): void
    {
        $this->files->addNamespace($namespace, $hint);
    }

    public function addJsonPath($path): void
    {
        $this->files->addJsonPath($path);
    }

    public function namespaces(): array
    {
        return $this->files->namespaces();
    }

    public function addPath(string $path): void
    {
        if (method_exists($this->files, 'addPath')) {
            $this->files->addPath($path);
        }
    }

    /** @return array<string, mixed> */
    private function fromDatabase(string $locale, string $group): array
    {
        try {
            return self::$cache[$locale.'.'.$group] ??= Arr::undot(
                Translation::query()
                    ->where('locale', $locale)
                    ->where('group', $group)
                    ->whereNotNull('value')
                    ->orderBy('id')
                    ->pluck('value', 'key')
                    ->all()
            );
        } catch (QueryException) {
            // The table does not exist yet (before the first migration).
            return [];
        }
    }
}
