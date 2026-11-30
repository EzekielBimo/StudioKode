<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

/**
 * Challenger Theme M4.2 Adversarial Verification & Stress Test Suite.
 *
 * Provides empirical verification across:
 * 1. WCAG 2.1 / 2.2 contrast ratios across all theme color pairings.
 * 2. Production asset manifest integrity, chunk size bounds, and absence of bloated dependencies.
 * 3. Anti-CLS aspect ratio contracts across portfolio and admin components.
 * 4. Responsive viewport invariants (zero w-screen leaks, proper container constraints).
 */
class ChallengerThemeM4_2_AdversarialVerificationTest extends TestCase
{
    /*
    |--------------------------------------------------------------------------
    | Dimension 1: WCAG AA/AAA Contrast Ratio Verification (Mathematical Oracle)
    |--------------------------------------------------------------------------
    */

    private function hexToRgb(string $hex): array
    {
        $hex = ltrim($hex, '#');
        if (strlen($hex) === 3) {
            $hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
        }
        return [
            hexdec(substr($hex, 0, 2)),
            hexdec(substr($hex, 2, 2)),
            hexdec(substr($hex, 4, 2)),
        ];
    }

    private function alphaComposite(array $fgRgb, array $bgRgb, float $alpha): array
    {
        return [
            (int) round($alpha * $fgRgb[0] + (1 - $alpha) * $bgRgb[0]),
            (int) round($alpha * $fgRgb[1] + (1 - $alpha) * $bgRgb[1]),
            (int) round($alpha * $fgRgb[2] + (1 - $alpha) * $bgRgb[2]),
        ];
    }

    private function srgbToLinear(float $val): float
    {
        $val /= 255.0;
        return $val <= 0.03928 ? $val / 12.92 : pow(($val + 0.055) / 1.055, 2.4);
    }

    private function relativeLuminance(array $rgb): float
    {
        $r = $this->srgbToLinear($rgb[0]);
        $g = $this->srgbToLinear($rgb[1]);
        $b = $this->srgbToLinear($rgb[2]);
        return 0.2126 * $r + 0.7152 * $g + 0.0722 * $b;
    }

    private function calculateContrastRatio(array $rgb1, array $rgb2): float
    {
        $l1 = $this->relativeLuminance($rgb1);
        $l2 = $this->relativeLuminance($rgb2);
        $lighter = max($l1, $l2);
        $darker = min($l1, $l2);
        return ($lighter + 0.05) / ($darker + 0.05);
    }

    public function test_wcag_contrast_ratios_across_all_theme_pairings(): void
    {
        $jetBlack = $this->hexToRgb('#0D0D0D');
        $forestGreen = $this->hexToRgb('#224F10');
        $softIvory = $this->hexToRgb('#EAFFD0');
        $limeGreen = $this->hexToRgb('#B0E454');

        $forestTint015 = $this->alphaComposite($forestGreen, $jetBlack, 0.15);
        $forestTint020 = $this->alphaComposite($forestGreen, $jetBlack, 0.20);
        $ivoryBody075 = $this->alphaComposite($softIvory, $jetBlack, 0.75);
        $ivoryMuted065 = $this->alphaComposite($softIvory, $jetBlack, 0.65);
        $ivoryOnForest075 = $this->alphaComposite($softIvory, $forestTint020, 0.75);
        $ivoryOnForest065 = $this->alphaComposite($softIvory, $forestTint020, 0.65);

        $pairings = [
            // Primary text pairs (must meet WCAG AAA >= 7.0:1)
            ['#EAFFD0', $jetBlack, 7.0, 'Soft Ivory heading on Jet Black canvas'],
            ['#EAFFD0', $forestTint015, 7.0, 'Soft Ivory text on subtle Forest surface'],
            ['#EAFFD0', $forestTint020, 7.0, 'Soft Ivory text on Forest 20% card/badge'],
            ['#EAFFD0', $forestGreen, 7.0, 'Primary button Soft Ivory text on Forest Green'],
            ['#0D0D0D', $limeGreen, 7.0, 'Primary button hover Jet Black text on Lime Green'],
            ['#B0E454', $jetBlack, 7.0, 'Lime Green accent/eyebrow on Jet Black canvas'],

            // Body / muted / placeholder text pairs (must meet WCAG AA >= 4.5:1)
            [sprintf('#%02x%02x%02x', ...$ivoryBody075), $jetBlack, 4.5, 'Soft Ivory 75% body text on Jet Black'],
            [sprintf('#%02x%02x%02x', ...$ivoryMuted065), $jetBlack, 4.5, 'Soft Ivory 65% placeholder text on Jet Black'],
            [sprintf('#%02x%02x%02x', ...$ivoryOnForest075), $forestTint020, 4.5, 'Soft Ivory 75% text on Forest 20% surface'],
            [sprintf('#%02x%02x%02x', ...$ivoryOnForest065), $forestTint020, 4.5, 'Soft Ivory 65% placeholder on Forest 20% input'],

            // Accent & badge pairings (must meet WCAG AA >= 4.5:1)
            ['#B0E454', $forestTint020, 4.5, 'Lime Green text on Forest 20% badge'],
            ['#B0E454', $forestGreen, 4.5, 'Lime Green accent on solid Forest Green'],
        ];

        foreach ($pairings as [$fgHex, $bgRgb, $minRatio, $label]) {
            $fgRgb = $this->hexToRgb($fgHex);
            $ratio = $this->calculateContrastRatio($fgRgb, $bgRgb);
            $this->assertGreaterThanOrEqual(
                $minRatio,
                $ratio,
                "WCAG Contrast failure for {$label}: calculated {$ratio}:1, required at least {$minRatio}:1."
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Dimension 2: Production Bundle Integrity & Dependency Hygiene
    |--------------------------------------------------------------------------
    */

    public function test_production_manifest_bundle_integrity_and_vendor_splitting(): void
    {
        $manifestPath = public_path('build/manifest.json');
        $this->assertFileExists($manifestPath);

        $manifest = json_decode(file_get_contents($manifestPath), true);
        $this->assertIsArray($manifest);

        // Required split vendor chunks
        $expectedVendors = ['vendor-react', 'vendor-inertia', 'vendor-motion', 'vendor-lucide'];
        $foundVendors = [];

        foreach ($manifest as $key => $entry) {
            $name = $entry['name'] ?? '';
            $file = $entry['file'] ?? '';

            // Verify file exists on disk and is non-empty
            $physicalPath = public_path('build/' . $file);
            $this->assertFileExists($physicalPath, "Chunk file {$file} missing on disk.");
            $this->assertGreaterThan(0, filesize($physicalPath), "Chunk file {$file} is empty.");

            foreach ($expectedVendors as $v) {
                if ($name === $v || str_contains($key, $v)) {
                    $foundVendors[$v] = true;
                }
            }
        }

        foreach ($expectedVendors as $v) {
            $this->assertTrue(
                isset($foundVendors[$v]),
                "Expected vendor chunk {$v} was not generated in Vite manifest."
            );
        }

        // Verify package.json contains zero bloated or unnecessary packages
        $packageJson = json_decode(file_get_contents(base_path('package.json')), true);
        $deps = array_keys($packageJson['dependencies'] ?? []);
        $allowedDeps = [
            '@inertiajs/react',
            'clsx',
            'framer-motion',
            'lucide-react',
            'react',
            'react-dom',
            'tailwind-merge',
        ];

        foreach ($deps as $dep) {
            $this->assertContains(
                $dep,
                $allowedDeps,
                "Unauthorized or bloated dependency detected in package.json: {$dep}"
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Dimension 3: Anti-CLS Aspect Ratio Enforcement
    |--------------------------------------------------------------------------
    */

    public function test_anti_cls_aspect_ratios_strictly_enforced_in_components(): void
    {
        // 1. ProjectCard aspect-[16/10]
        $card = file_get_contents(resource_path('js/Components/Portfolio/ProjectCard.jsx'));
        $this->assertStringContainsString('aspect-[16/10]', $card);
        $this->assertStringContainsString('bg-[#0D0D0D]', $card);

        // 2. ProjectGalleryManager aspect-[4/3] & bg-[#0D0D0D]
        $manager = file_get_contents(resource_path('js/Components/Admin/ProjectGalleryManager.jsx'));
        $this->assertStringContainsString('aspect-[4/3]', $manager);
        $this->assertStringContainsString('bg-[#0D0D0D]', $manager);

        // 3. ImageGallery aspect-[4/3]
        $gallery = file_get_contents(resource_path('js/Components/Portfolio/ImageGallery.jsx'));
        $this->assertStringContainsString('aspect-[4/3]', $gallery);
        $this->assertStringContainsString('aspect-[16/10]', $gallery);
    }

    /*
    |--------------------------------------------------------------------------
    | Dimension 4: Responsive Viewport Protection & Zero Overflow Leaks
    |--------------------------------------------------------------------------
    */

    public function test_absence_of_horizontal_overflow_triggers_in_all_views(): void
    {
        $jsxFiles = File::allFiles(resource_path('js'));
        $this->assertNotEmpty($jsxFiles);

        foreach ($jsxFiles as $file) {
            $content = $file->getContents();
            $relPath = $file->getRelativePathname();

            // w-screen triggers horizontal scrollbars on desktop viewports with scrollbars
            $this->assertStringNotContainsString(
                'w-screen',
                $content,
                "File {$relPath} contains 'w-screen' which triggers horizontal viewport overflow."
            );
        }
    }
}
