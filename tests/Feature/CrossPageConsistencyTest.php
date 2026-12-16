<?php

namespace Tests\Feature;

use App\Models\Project;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\E2E\E2ETestCase;

/**
 * Cross-Page UI/UX Unification & R2 Preservation Acceptance Suite.
 *
 * Verifies unified typography, spacing, surface, badge, focus-ring, reduced-motion,
 * and R2 structural preservation rules across all public pages and shared primitives.
 */
class CrossPageConsistencyTest extends E2ETestCase
{
    public function test_public_pages_and_shared_components_enforce_four_color_palette_and_antislop_rules(): void
    {
        $publicFiles = [
            'Pages/Home/Index.jsx',
            'Pages/Projects/Index.jsx',
            'Pages/Projects/Show.jsx',
            'Pages/Studio/Index.jsx',
            'Pages/Contact/Index.jsx',
            'Components/Navigation/Navbar.jsx',
            'Components/Navigation/MobileMenu.jsx',
            'Components/Navigation/Footer.jsx',
            'Components/UI/Badge.jsx',
            'Components/UI/InView.jsx',
            'Components/UI/Modal.jsx',
            'Components/Portfolio/ProjectCard.jsx',
            'Components/Portfolio/FilterBar.jsx',
            'Components/Portfolio/ImageGallery.jsx',
        ];

        $backdropBlurAllowed = [
            'Components/Navigation/Navbar.jsx',
            'Components/UI/Modal.jsx',
        ];

        foreach ($publicFiles as $relativePath) {
            $fullPath = resource_path('js/' . $relativePath);
            $this->assertFileExists($fullPath, "Expected JSX file missing: {$relativePath}");

            $content = file_get_contents($fullPath);
            $this->assertNotFalse($content);

            $this->assertUsesOnlyFourBrandColors($content, $relativePath);
            $this->assertDoesNotMatchRegularExpression('/\bfont-mono\b/', $content, "{$relativePath} must not use font-mono.");
            $this->assertDoesNotMatchRegularExpression('/\bw-screen\b/', $content, "{$relativePath} must not use w-screen.");
            $this->assertStringNotContainsString('—', $content, "{$relativePath} must not contain em-dash characters.");

            if (!in_array($relativePath, $backdropBlurAllowed, true)) {
                $this->assertStringNotContainsString('backdrop-blur', $content, "{$relativePath} must not use backdrop-blur.");
            }
        }
    }

    public function test_badge_and_project_surfaces_use_compact_category_badge_and_area_size_null_guard(): void
    {
        $badge = file_get_contents(resource_path('js/Components/UI/Badge.jsx'));
        $show = file_get_contents(resource_path('js/Pages/Projects/Show.jsx'));
        $card = file_get_contents(resource_path('js/Components/Portfolio/ProjectCard.jsx'));
        $projectsIndex = file_get_contents(resource_path('js/Pages/Projects/Index.jsx'));

        // Badge supports size="default" and size="compact" without hover color on non-interactive outline span
        $this->assertMatchesRegularExpression('/size\s*=\s*[\'"]default[\'"]/', $badge);
        $this->assertMatchesRegularExpression('/compact\s*:/', $badge);
        $this->assertStringContainsString('px-2.5 py-0.5', $badge);
        $this->assertStringContainsString('text-[9px]', $badge);
        $this->assertStringContainsString('px-3.5 py-1', $badge);
        $this->assertStringContainsString('text-[11px]', $badge);
        $this->assertStringNotContainsString('hover:text-[#B0E454]', $badge);

        // Projects/Show uses compact Badge for category and guards area_size
        $this->assertMatchesRegularExpression('/<Badge\b[^>]*\bsize=[\'"]compact[\'"]/s', $show);
        $this->assertMatchesRegularExpression('/project\.area_size\s*&&\s*<Badge\b[^>]*\bsize=[\'"]compact[\'"]/s', $show);
        $this->assertMatchesRegularExpression('/<Button\b[^>]*href=[\'"]\/projects[\'"]/s', $show);
        $this->assertStringContainsString('grid-cols-2 md:grid-cols-4', $show);
        $this->assertStringContainsString('aspect-[16/10] sm:aspect-[21/9]', $show);
        $this->assertStringContainsString('text-4xl sm:text-5xl lg:text-6xl leading-[1.06]', $show);
        $this->assertStringNotContainsString('rounded-2xl border border-[#EAFFD0]/15', $show);

        // ProjectCard renders compact category badge and preserves anti-CLS + sr-only featured marker
        $hasCompactSizeProp = (bool) preg_match('/\bsize=[\'"]compact[\'"]/', $card);
        $hasCompactInlinePill = str_contains($card, 'px-2.5 py-0.5')
            && (bool) preg_match('/text-\[(?:8\.5|9)px\]/', $card);
        $this->assertTrue(
            $hasCompactSizeProp || $hasCompactInlinePill,
            'ProjectCard.jsx must render a compact category badge.'
        );
        $this->assertStringContainsString('aspect-[16/10]', $card);
        $this->assertStringContainsString('Featured Sanctuary', $card);
        $this->assertStringContainsString('sr-only', $card);
        $this->assertStringContainsString('focus-visible:ring-offset-2', $card);
        $this->assertStringContainsString('focus-visible:ring-offset-[#0D0D0D]', $card);

        // Projects/Index aligns header typography, spacing, and uses <Button> for empty-state reset
        $this->assertStringContainsString('pt-10', $projectsIndex);
        $this->assertStringContainsString('sm:pt-14', $projectsIndex);
        $this->assertStringContainsString('text-4xl sm:text-5xl lg:text-6xl leading-[1.06]', $projectsIndex);
        $this->assertMatchesRegularExpression('/<Button\b[^>]*>.*?Reset Search/s', $projectsIndex);
        $this->assertStringContainsString('grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8', $projectsIndex);
    }

    public function test_studio_page_uses_editorial_eyebrow_full_width_sections_and_preserves_r2_structure(): void
    {
        $studio = file_get_contents(resource_path('js/Pages/Studio/Index.jsx'));

        // Unified top rhythm and typography
        $this->assertStringContainsString('pt-10', $studio);
        $this->assertStringContainsString('sm:pt-14', $studio);
        $this->assertStringContainsString('max-w-7xl', $studio);
        $this->assertStringContainsString('grid-cols-1 md:grid-cols-2', $studio);
        $this->assertMatchesRegularExpression(
            '/<h1\b[^>]*\btext-4xl\s+sm:text-6xl\s+md:text-7xl\s+lg:text-8xl\b[^>]*\bleading-\[1\.05\]|<h1\b[^>]*\bleading-\[1\.05\][^>]*\btext-4xl\s+sm:text-6xl\s+md:text-7xl\s+lg:text-8xl\b/s',
            $studio
        );
        $this->assertStringContainsString('text-3xl sm:text-5xl lg:text-6xl leading-[1.06]', $studio);

        // Editorial eyebrow (no pill wrapper around Hero eyebrow)
        $this->assertDoesNotMatchRegularExpression(
            '/rounded-full[^>]*bg-\[#224F10\]\/20[^>]*>\s*(?:<MapPin[^>]*>\s*)?Kode Landscape Studio/is',
            $studio
        );
        $this->assertStringContainsString('Kode Landscape Studio', $studio);
        $this->assertStringContainsString('Bali, Indonesia', $studio);

        // Full-width sections (no floating rounded-3xl mx-3 sm:mx-6 section band wrappers)
        $this->assertStringNotContainsString('rounded-3xl mx-3 sm:mx-6', $studio);
        $this->assertStringNotContainsString('mx-3 sm:mx-6', $studio);

        // R2 Concept Steps (5 steps, top-aligned justify-start, 2-line title slot min-h-[2.75em])
        $this->assertStringContainsString('justify-start', $studio);
        $this->assertStringContainsString('min-h-[2.75em]', $studio);
        foreach (['01', '02', '03', '04', '05'] as $stepNumber) {
            $this->assertStringContainsString($stepNumber, $studio);
        }

        // R2 3 Property Value cards stacking vertically on tablet
        $this->assertStringContainsString('grid-cols-1 lg:grid-cols-3', $studio);

        // R2 Hero CTA & removed Accolades
        $this->assertStringContainsString('Book Consultation', $studio);
        $this->assertStringNotContainsString('Peer & Industry Accolades', $studio);
        $this->assertStringNotContainsString('Accolades', $studio);
    }

    public function test_home_page_preserves_exact_r2_section_order_and_unified_cta_surface(): void
    {
        $home = file_get_contents(resource_path('js/Pages/Home/Index.jsx'));

        // Exact R2 section order
        $anchors = [
            'Mediating between architectural form and untamed nature.',
            'Kode Landscape Studio',
            'Read Studio Profile',
            'photoRows.map',
            'Our Studio Philosophy',
            'Begin A Conversation',
            'Book Consultation',
        ];

        $lastPos = -1;
        foreach ($anchors as $anchor) {
            $pos = strpos($home, $anchor, max(0, $lastPos + 1));
            $this->assertNotFalse($pos, "Home/Index.jsx missing expected R2 anchor in order: {$anchor}");
            $this->assertGreaterThan($lastPos, $pos, "Home/Index.jsx section order violated at anchor: {$anchor}");
            $lastPos = $pos;
        }

        // Removed R2 items stay removed
        $this->assertStringNotContainsString('Curated Sanctuaries', $home);
        $this->assertStringNotContainsString('Portfolio Archive', $home);
        $this->assertStringNotContainsString('Projects Completed', $home);
        $this->assertStringNotContainsString('Hectares Transformed', $home);
        $this->assertDoesNotMatchRegularExpression('/aria-label=["\'](?:Pause|Resume)[^"\']*["\']/', $home);

        // Unified CTA button, divider border, and marquee image resilience
        $this->assertMatchesRegularExpression('/<Button\b[^>]*href=[\'"]\/studio[\'"][^>]*>.*?Read Studio Profile/s', $home);
        $this->assertMatchesRegularExpression('/border-t\s+border-\[#EAFFD0\]\/15[^>]*>.*?Begin A Conversation/s', $home);
        $this->assertStringContainsString('grid-cols-1 md:grid-cols-3', $home);
        $this->assertStringContainsString('FALLBACK_IMAGE', $home);
        $this->assertStringContainsString('dataset.fallback', $home);
    }

    public function test_contact_page_preserves_single_bali_studio_above_formsubmit_form_and_unified_controls(): void
    {
        $contact = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));

        // Single KODE LANDSCAPE STUDIO above New Message compose form
        $studioPos = strpos($contact, 'primaryStudio.city');
        if ($studioPos === false) {
            $studioPos = strpos($contact, 'studios.map');
        }
        $studioTitleFallbackPos = strpos($contact, 'KODE LANDSCAPE STUDIO');
        $formPos = strpos($contact, 'New Message');
        $this->assertNotFalse($formPos, 'Contact/Index.jsx must include New Message compose form.');
        $anchorPos = $studioPos !== false ? $studioPos : $studioTitleFallbackPos;
        $this->assertNotFalse($anchorPos, 'Contact/Index.jsx must render studios block.');
        $this->assertLessThan($formPos, $anchorPos, 'Studio block must appear above New Message compose form.');

        // R2 layout, alignment, and Commission Timeline removal
        $this->assertStringContainsString('lg:items-center', $contact);
        $this->assertStringContainsString('grid-cols-1 lg:grid-cols-12 gap-16', $contact);
        $this->assertStringNotContainsString('Commission Timeline', $contact);

        // Unified top rhythm, H1, focus rings, and FormSubmit fields
        $this->assertStringContainsString('pt-10', $contact);
        $this->assertStringContainsString('sm:pt-14', $contact);
        $this->assertStringContainsString('text-4xl sm:text-5xl lg:text-6xl leading-[1.06]', $contact);
        $this->assertStringContainsString('focus-visible:ring-offset-2', $contact);
        $this->assertStringContainsString('focus-visible:ring-offset-[#0D0D0D]', $contact);
        $this->assertStringContainsString('kodelandscapestudio@gmail.com', $contact);
        $this->assertStringContainsString('Your email address', $contact);
        $this->assertStringContainsString('Write your message...', $contact);
        $this->assertStringNotContainsString('useForm', $contact);
        $this->assertStringNotContainsString('/inquiries', $contact);
    }

    public function test_navigation_footer_modal_and_inview_enforce_unified_contracts(): void
    {
        $navbar = file_get_contents(resource_path('js/Components/Navigation/Navbar.jsx'));
        $mobileMenu = file_get_contents(resource_path('js/Components/Navigation/MobileMenu.jsx'));
        $footer = file_get_contents(resource_path('js/Components/Navigation/Footer.jsx'));
        $inView = file_get_contents(resource_path('js/Components/UI/InView.jsx'));
        $modal = file_get_contents(resource_path('js/Components/UI/Modal.jsx'));

        // Navbar & MobileMenu Consultation CTA + unified py-1 nav links + ring offset
        $this->assertStringContainsString('Consultation', $navbar);
        $this->assertStringContainsString('Consultation', $mobileMenu);
        $this->assertStringNotContainsString('py-0.5', $navbar);
        $this->assertStringContainsString('py-1', $navbar);
        $this->assertStringContainsString('focus-visible:ring-offset-2', $navbar);
        $this->assertStringContainsString('focus-visible:ring-offset-[#0D0D0D]', $navbar);

        // MobileMenu Bali studio location (no Kyoto/Zurich/Melbourne mismatch)
        $this->assertStringContainsString('Kode Landscape Studio', $mobileMenu);
        $this->assertStringContainsString('Bali, Indonesia', $mobileMenu);
        $this->assertStringNotContainsString('Kyoto', $mobileMenu);
        $this->assertStringContainsString('focus-visible:ring-offset-2', $mobileMenu);

        // Footer displays official Bali studio address, contact channels, StudioKode watermark & public routes
        $this->assertStringContainsString('StudioKode', $footer);
        $this->assertStringContainsString('Bali 82121, Indonesia', $footer);
        $this->assertStringContainsString('kodelandscapestudio@gmail.com', $footer);
        $this->assertStringContainsString('082188336577', $footer);
        $this->assertStringContainsString('@kodelandscape', $footer);
        foreach (['/', '/projects', '/studio', '/contact'] as $route) {
            $this->assertStringContainsString($route, $footer);
        }

        // InView SSR-safe reduced-motion guard (useReducedMotion() === true or shouldReduceMotion === true)
        $this->assertStringContainsString('useReducedMotion', $inView);
        $this->assertMatchesRegularExpression('/(?:useReducedMotion\(\)|shouldReduceMotion)\s*===\s*true\b/', $inView);

        // Modal standardized close focus ring
        $this->assertStringContainsString('focus-visible:ring-offset-2', $modal);
        $this->assertStringContainsString('focus-visible:ring-offset-[#0D0D0D]', $modal);
    }

    public function test_all_five_public_inertia_routes_and_contact_studio_props_resolve_cleanly(): void
    {
        $project = Project::query()->whereNotNull('published_at')->first();
        $this->assertNotNull($project, 'Seeded dataset must provide at least one published project.');

        $routes = [
            '/' => 'Home/Index',
            '/projects' => 'Projects/Index',
            '/projects/' . $project->slug => 'Projects/Show',
            '/studio' => 'Studio/Index',
            '/contact' => 'Contact/Index',
        ];

        foreach ($routes as $uri => $component) {
            $response = $this->get($uri);
            $response->assertStatus(200);
            $response->assertInertia(fn (Assert $page) => $page->component($component));
            $response->assertSee('<meta name="theme-color" content="#0D0D0D">', false);
        }

        $this->get('/contact')->assertInertia(fn (Assert $page) => $page
            ->component('Contact/Index')
            ->has('studios', 1)
            ->where('studios.0.city', 'KODE LANDSCAPE STUDIO')
        );
    }
}
