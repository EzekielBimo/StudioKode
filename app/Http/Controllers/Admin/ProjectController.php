<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    /**
     * Display a listing of projects with search, filter, and eager loaded image counts.
     */
    public function index(Request $request): Response
    {
        $query = Project::query()->withCount('images');

        // Filter by featured status toggle (?featured=1 or ?featured=0)
        if ($request->has('featured') && $request->query('featured') !== '' && $request->query('featured') !== null) {
            $featured = $request->query('featured');
            if ($featured === '1' || $featured === 'true' || $featured === 1 || $featured === true) {
                $query->where('is_featured', true);
            } elseif ($featured === '0' || $featured === 'false' || $featured === 0 || $featured === false) {
                $query->where('is_featured', false);
            }
        }

        // Filter by project category
        $rawCategory = $request->query('category');
        if (is_string($rawCategory) && trim($rawCategory) !== '' && strtolower(trim($rawCategory)) !== 'all') {
            $query->category(trim($rawCategory));
        }

        // Full-text search across project title and location
        $rawSearch = $request->query('search');
        if (is_string($rawSearch) && trim($rawSearch) !== '') {
            $escapedSearch = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], trim($rawSearch));
            $likePattern = "%{$escapedSearch}%";
            $likeOperator = DB::getDriverName() === 'pgsql' ? 'ILIKE' : 'LIKE';
            $query->where(function ($q) use ($likePattern, $likeOperator) {
                $q->whereRaw("title {$likeOperator} ? ESCAPE '!'", [$likePattern])
                  ->orWhereRaw("location {$likeOperator} ? ESCAPE '!'", [$likePattern]);
            });
        }

        // Paginate results ordered by latest id
        $projects = $query->latest('id')->paginate(10)->withQueryString();

        $filters = [
            'search' => is_string($rawSearch) ? $rawSearch : '',
            'featured' => is_string($request->query('featured')) ? $request->query('featured') : '',
        ];

        if (is_string($rawCategory)) {
            $filters['category'] = $rawCategory;
        }

        return Inertia::render('Admin/Projects/Index', [
            'projects' => $projects,
            'filters' => $filters,
        ]);
    }

    /**
     * Show the form for creating a new project.
     */
    public function create(): Response
    {
        return Inertia::render('Admin/Projects/Create');
    }

    /**
     * Generate a guaranteed non-empty unique fallback slug when Str::slug returns empty.
     */
    private function generateFallbackSlug(?int $ignoreProjectId = null): string
    {
        do {
            $candidate = 'project-' . Str::lower(Str::random(8));
        } while (
            Project::where('slug', $candidate)
                ->when($ignoreProjectId !== null, fn ($q) => $q->where('id', '!=', $ignoreProjectId))
                ->exists()
        );

        return $candidate;
    }

    /**
     * Resolve slug input from raw slug or title, falling back safely for non-ASCII/emoji strings.
     */
    private function resolveSlugInput(mixed $rawSlug, mixed $title, ?int $ignoreProjectId = null): ?string
    {
        $trimmedRawSlug = is_string($rawSlug) ? trim($rawSlug) : '';
        if ($trimmedRawSlug !== '') {
            $slugified = Str::slug($trimmedRawSlug);
            return $slugified !== '' ? $slugified : $this->generateFallbackSlug($ignoreProjectId);
        }

        $trimmedTitle = is_string($title) ? trim($title) : '';
        if ($trimmedTitle !== '') {
            $slugified = Str::slug($trimmedTitle);
            return $slugified !== '' ? $slugified : $this->generateFallbackSlug($ignoreProjectId);
        }

        return null;
    }

    /**
     * Store a newly created project in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        // Auto-generate slug from title if slug is empty or omitted
        $resolvedSlug = $this->resolveSlugInput($request->input('slug'), $request->input('title'));
        if ($resolvedSlug !== null) {
            $request->merge(['slug' => $resolvedSlug]);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('projects', 'slug')],
            'excerpt' => ['nullable', 'string'],
            'description' => ['required', 'string'],
            'client' => ['nullable', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'year' => ['required', 'integer', 'min:1900', 'max:2100'],
            'area_size' => ['required', 'string', 'max:50'],
            'category' => ['nullable', 'string', 'max:50', Rule::in(Project::CATEGORIES)],
            'cover_image' => ['nullable', 'image', 'max:10240'],
            'masterplan_image' => ['nullable', 'image', 'max:10240'],
            'is_featured' => ['nullable'],
            'published_at' => ['nullable', 'date'],
        ], [
            'title.required' => 'Judul proyek wajib diisi.',
            'title.max' => 'Judul proyek maksimal 255 karakter.',
            'description.required' => 'Deskripsi proyek wajib diisi.',
            'client.max' => 'Nama klien maksimal 255 karakter.',
            'location.required' => 'Lokasi proyek wajib diisi.',
            'location.max' => 'Lokasi proyek maksimal 255 karakter.',
            'year.required' => 'Tahun proyek wajib diisi.',
            'year.integer' => 'Tahun proyek harus berupa angka valid.',
            'year.min' => 'Tahun proyek minimal 1900.',
            'year.max' => 'Tahun proyek maksimal 2100.',
            'area_size.required' => 'Luas area proyek wajib diisi.',
            'area_size.max' => 'Luas area proyek maksimal 50 karakter.',
            'category.in' => 'Kategori proyek yang dipilih tidak valid.',
            'slug.unique' => 'Slug proyek sudah digunakan. Silakan gunakan slug lain.',
            'cover_image.uploaded' => 'Gambar sampul gagal diunggah. Pastikan ukuran berkas maksimal 10 MB.',
            'cover_image.image' => 'File gambar sampul harus berupa berkas gambar yang valid.',
            'cover_image.max' => 'Ukuran gambar sampul tidak boleh melebihi 10 MB.',
            'masterplan_image.uploaded' => 'Gambar masterplan gagal diunggah. Pastikan ukuran berkas maksimal 10 MB.',
            'masterplan_image.image' => 'File gambar masterplan harus berupa berkas gambar yang valid.',
            'masterplan_image.max' => 'Ukuran gambar masterplan tidak boleh melebihi 10 MB.',
            'published_at.date' => 'Format tanggal publikasi tidak valid.',
        ]);

        // Upload cover_image to public disk (projects/ directory)
        if ($request->hasFile('cover_image')) {
            $validated['cover_image'] = $request->file('cover_image')->store('projects', 'public');
        } else {
            $validated['cover_image'] = 'projects/default-cover.jpg';
        }

        // Upload masterplan_image to public disk (projects/ directory) if provided
        if ($request->hasFile('masterplan_image')) {
            $validated['masterplan_image'] = $request->file('masterplan_image')->store('projects', 'public');
        } else {
            $validated['masterplan_image'] = null;
        }

        // Ensure slug exists and is never empty string
        if (empty($validated['slug'])) {
            $slugifiedTitle = Str::slug($validated['title']);
            $validated['slug'] = $slugifiedTitle !== '' ? $slugifiedTitle : $this->generateFallbackSlug();
        }

        // Ensure default category if omitted
        if (empty($validated['category'])) {
            $validated['category'] = Project::CATEGORY_DESIGN;
        }

        // Handle booleans and timestamps
        $validated['is_featured'] = $request->boolean('is_featured');
        $validated['published_at'] = $request->filled('published_at')
            ? Carbon::parse($request->input('published_at'))->setTimezone(config('app.timezone'))
            : null;

        Project::create($validated);

        Cache::forget('home.featured_projects');

        return redirect()->route('admin.projects.index')
            ->with('success', 'Proyek berhasil ditambahkan.');
    }

    /**
     * Show the specified project or redirect to edit.
     */
    public function show(Project $project): RedirectResponse
    {
        return redirect()->route('admin.projects.edit', $project);
    }

    /**
     * Show the form for editing the specified project with eager-loaded gallery images.
     */
    public function edit(Project $project): Response
    {
        $project->load(['images' => fn ($q) => $q->orderBy('sort_order', 'asc')]);

        return Inertia::render('Admin/Projects/Edit', [
            'project' => $project,
        ]);
    }

    /**
     * Update the specified project in storage.
     */
    public function update(Request $request, Project $project): RedirectResponse
    {
        // Auto-generate slug from title if empty
        $resolvedSlug = $this->resolveSlugInput($request->input('slug'), $request->input('title'), $project->id);
        if ($resolvedSlug !== null) {
            $request->merge(['slug' => $resolvedSlug]);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('projects', 'slug')->ignore($project->id)],
            'excerpt' => ['nullable', 'string'],
            'description' => ['required', 'string'],
            'client' => ['nullable', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'year' => ['required', 'integer', 'min:1900', 'max:2100'],
            'area_size' => ['required', 'string', 'max:50'],
            'category' => ['nullable', 'string', 'max:50', Rule::in(Project::CATEGORIES)],
            'cover_image' => ['nullable', 'image', 'max:10240'],
            'masterplan_image' => ['nullable', 'image', 'max:10240'],
            'is_featured' => ['nullable'],
            'published_at' => ['nullable', 'date'],
        ], [
            'title.required' => 'Judul proyek wajib diisi.',
            'title.max' => 'Judul proyek maksimal 255 karakter.',
            'description.required' => 'Deskripsi proyek wajib diisi.',
            'client.max' => 'Nama klien maksimal 255 karakter.',
            'location.required' => 'Lokasi proyek wajib diisi.',
            'location.max' => 'Lokasi proyek maksimal 255 karakter.',
            'year.required' => 'Tahun proyek wajib diisi.',
            'year.integer' => 'Tahun proyek harus berupa angka valid.',
            'year.min' => 'Tahun proyek minimal 1900.',
            'year.max' => 'Tahun proyek maksimal 2100.',
            'area_size.required' => 'Luas area proyek wajib diisi.',
            'area_size.max' => 'Luas area proyek maksimal 50 karakter.',
            'category.in' => 'Kategori proyek yang dipilih tidak valid.',
            'slug.unique' => 'Slug proyek sudah digunakan oleh proyek lain.',
            'cover_image.uploaded' => 'Gambar sampul gagal diunggah. Pastikan ukuran berkas maksimal 10 MB.',
            'cover_image.image' => 'File gambar sampul harus berupa berkas gambar yang valid.',
            'cover_image.max' => 'Ukuran gambar sampul tidak boleh melebihi 10 MB.',
            'masterplan_image.uploaded' => 'Gambar masterplan gagal diunggah. Pastikan ukuran berkas maksimal 10 MB.',
            'masterplan_image.image' => 'File gambar masterplan harus berupa berkas gambar yang valid.',
            'masterplan_image.max' => 'Ukuran gambar masterplan tidak boleh melebihi 10 MB.',
            'published_at.date' => 'Format tanggal publikasi tidak valid.',
        ]);

        // Retain existing cover_image if no new file is uploaded
        if ($request->hasFile('cover_image')) {
            if ($project->cover_image && !str_starts_with($project->cover_image, 'http') && Storage::disk('public')->exists($project->cover_image)) {
                Storage::disk('public')->delete($project->cover_image);
            }
            $validated['cover_image'] = $request->file('cover_image')->store('projects', 'public');
        } else {
            unset($validated['cover_image']);
        }

        // Retain existing masterplan_image if no new file is uploaded
        if ($request->hasFile('masterplan_image')) {
            if ($project->masterplan_image && !str_starts_with($project->masterplan_image, 'http') && Storage::disk('public')->exists($project->masterplan_image)) {
                Storage::disk('public')->delete($project->masterplan_image);
            }
            $validated['masterplan_image'] = $request->file('masterplan_image')->store('projects', 'public');
        } else {
            unset($validated['masterplan_image']);
        }

        // Ensure slug is never empty string
        if (array_key_exists('slug', $validated) && empty($validated['slug'])) {
            $slugifiedTitle = Str::slug($validated['title']);
            $validated['slug'] = $slugifiedTitle !== '' ? $slugifiedTitle : $this->generateFallbackSlug($project->id);
        }

        // Ensure default or retained category if omitted or empty
        if (array_key_exists('category', $validated) && empty($validated['category'])) {
            $validated['category'] = $project->category ?: Project::CATEGORY_DESIGN;
        }

        // Handle booleans and timestamps
        if ($request->has('is_featured')) {
            $validated['is_featured'] = $request->boolean('is_featured');
        }
        if ($request->has('published_at')) {
            $validated['published_at'] = $request->filled('published_at')
                ? Carbon::parse($request->input('published_at'))->setTimezone(config('app.timezone'))
                : null;
        }

        $project->update($validated);

        Cache::forget('home.featured_projects');

        return redirect()->route('admin.projects.index')
            ->with('success', 'Proyek berhasil diperbarui.');
    }

    /**
     * Remove the specified project from storage and delete associated files.
     */
    public function destroy(Project $project): RedirectResponse
    {
        // Clean up project cover and masterplan files from storage
        if ($project->cover_image && !str_starts_with($project->cover_image, 'http') && Storage::disk('public')->exists($project->cover_image)) {
            Storage::disk('public')->delete($project->cover_image);
        }
        if ($project->masterplan_image && !str_starts_with($project->masterplan_image, 'http') && Storage::disk('public')->exists($project->masterplan_image)) {
            Storage::disk('public')->delete($project->masterplan_image);
        }

        // Clean up child gallery image files from storage
        foreach ($project->images as $galleryImage) {
            if ($galleryImage->image_path && !str_starts_with($galleryImage->image_path, 'http') && Storage::disk('public')->exists($galleryImage->image_path)) {
                Storage::disk('public')->delete($galleryImage->image_path);
            }
        }

        // Cascade delete via Eloquent / DB foreign key cascade
        $project->delete();

        Cache::forget('home.featured_projects');

        return redirect()->route('admin.projects.index')
            ->with('success', 'Proyek berhasil dihapus.');
    }
}
