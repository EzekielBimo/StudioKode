<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Process;
use Tests\TestCase;

/**
 * Challenger M2 UI Theme Stress Test Suite.
 *
 * Adversarial empirical testing of Milestone 2 UI primitives, portfolio domain
 * components, and public pages under the Soft & Organic Luxury 4-color palette.
 */
class ChallengerM2_UIThemeStressTest extends TestCase
{
    /**
     * Test Button.jsx supports all required variants, sizes, and states.
     */
    public function test_button_component_interface_and_theme_contracts(): void
    {
        $path = resource_path('js/Components/UI/Button.jsx');
        $this->assertFileExists($path);
        $content = file_get_contents($path);

        // Required variants
        $this->assertStringContainsString('primary:', $content);
        $this->assertStringContainsString('secondary:', $content);
        $this->assertStringContainsString('outline:', $content);
        $this->assertStringContainsString('outline-light\':', $content);
        $this->assertStringContainsString('ghost:', $content);

        // Theme colors
        $this->assertStringContainsString('bg-[#224F10]', $content, 'Primary variant must use Forest Green #224F10');
        $this->assertStringContainsString('bg-[#224F10]/20', $content, 'Secondary variant must use subtle Forest Green tint');
        $this->assertStringContainsString('#B0E454', $content, 'Outline/hover accent must use Lime Green #B0E454');
        $this->assertStringContainsString('#EAFFD0', $content, 'Text must use Soft Ivory #EAFFD0');
        $this->assertStringContainsString('rounded-full', $content);
        $this->assertStringContainsString('duration-300 ease-out', $content);

        // Focus ring & offset
        $this->assertStringContainsString('focus-visible:ring-[#B0E454]', $content);
        $this->assertStringContainsString('focus-visible:ring-offset-[#0D0D0D]', $content);

        // Sizes
        $this->assertStringContainsString('sm:', $content);
        $this->assertStringContainsString('md:', $content);
        $this->assertStringContainsString('lg:', $content);

        // Dynamic element selection (Link vs button)
        $this->assertStringContainsString('if (href)', $content);
        $this->assertStringContainsString('<Link href={href}', $content);
        $this->assertStringContainsString('<button', $content);
        $this->assertStringContainsString('disabled={disabled}', $content);
    }

    /**
     * Test Badge.jsx variants and typography.
     */
    public function test_badge_component_interface_and_theme_contracts(): void
    {
        $path = resource_path('js/Components/UI/Badge.jsx');
        $this->assertFileExists($path);
        $content = file_get_contents($path);

        $this->assertStringContainsString('neutral:', $content);
        $this->assertStringContainsString('foliage:', $content);
        $this->assertStringContainsString('outline:', $content);
        $this->assertStringContainsString('outline-light\':', $content);

        $this->assertStringContainsString('bg-[#224F10]/15', $content);
        $this->assertStringContainsString('bg-[#224F10]/20', $content);
        $this->assertStringContainsString('#B0E454', $content);
        $this->assertStringContainsString('border-[#EAFFD0]/15', $content);
    }

    /**
     * Test Input.jsx multiline, required indicator, error state, and contrast.
     */
    public function test_input_component_interface_and_theme_contracts(): void
    {
        $path = resource_path('js/Components/UI/Input.jsx');
        $this->assertFileExists($path);
        $content = file_get_contents($path);

        // Subtle forest surface and soft ivory text
        $this->assertStringContainsString('bg-[#224F10]/15', $content);
        $this->assertStringContainsString('text-[#EAFFD0]', $content);
        $this->assertStringContainsString('placeholder:text-[#EAFFD0]/65', $content);
        $this->assertStringContainsString('focus:border-[#B0E454]', $content);

        // Multiline textarea vs text input
        $this->assertStringContainsString('multiline || type === \'textarea\'', $content);
        $this->assertStringContainsString('<textarea', $content);
        $this->assertStringContainsString('<input', $content);

        // Required and error indicators strictly within 4-color palette
        $this->assertStringContainsString('text-[#B0E454]', $content);
        $this->assertStringContainsString('border-[#B0E454]', $content);
    }

    /**
     * Test Modal.jsx backdrop blur, body overflow lock, and keyboard handler.
     */
    public function test_modal_component_interface_and_theme_contracts(): void
    {
        $path = resource_path('js/Components/UI/Modal.jsx');
        $this->assertFileExists($path);
        $content = file_get_contents($path);

        // Backdrop blur & jet black surface
        $this->assertStringContainsString('bg-[#0D0D0D]/90', $content);
        $this->assertStringContainsString('backdrop-blur-md', $content);
        $this->assertStringContainsString('bg-[#0D0D0D]', $content);
        $this->assertStringContainsString('border-[#EAFFD0]/15', $content);

        // Behavior: escape listener & overflow lock
        $this->assertStringContainsString('e.key === \'Escape\'', $content);
        $this->assertStringContainsString('document.body.style.overflow = \'hidden\'', $content);
        $this->assertStringContainsString('document.body.style.overflow = \'unset\'', $content);
        $this->assertStringContainsString('aria-label="Close modal"', $content);
        $this->assertStringContainsString('e.stopPropagation()', $content);
    }

    /**
     * Test ProjectCard.jsx anti-CLS aspect ratio, dark frame, and hover effects.
     */
    public function test_project_card_component_interface_and_theme_contracts(): void
    {
        $path = resource_path('js/Components/Portfolio/ProjectCard.jsx');
        $this->assertFileExists($path);
        $content = file_get_contents($path);

        // Anti-CLS aspect-[16/10]
        $this->assertStringContainsString('aspect-[16/10]', $content);
        $this->assertStringContainsString('bg-[#0D0D0D]', $content);
        $this->assertStringContainsString('border-[#EAFFD0]/15', $content);

        // Hover scale and title transition
        $this->assertStringContainsString('group-hover:scale-105', $content);
        $this->assertStringContainsString('group-hover:text-[#B0E454]', $content);
        $this->assertStringContainsString('text-[#EAFFD0]', $content);

        // Excerpt clamping and priority loading
        $this->assertStringContainsString('line-clamp-2', $content);
        $this->assertStringContainsString('loading={priority ? \'eager\' : \'lazy\'}', $content);
        $this->assertStringContainsString('decoding="async"', $content);
    }

    /**
     * Test FilterBar.jsx input, select dropdown, and divider.
     */
    public function test_filter_bar_component_interface_and_theme_contracts(): void
    {
        $path = resource_path('js/Components/Portfolio/FilterBar.jsx');
        $this->assertFileExists($path);
        $content = file_get_contents($path);

        // Divider
        $this->assertStringContainsString('border-b border-[#EAFFD0]/15', $content);

        // Search input
        $this->assertStringContainsString('bg-[#224F10]/15', $content);
        $this->assertStringContainsString('placeholder:text-[#EAFFD0]/65', $content);
        $this->assertStringContainsString('aria-label="Clear search"', $content);

        // Select options dark styling
        $this->assertStringContainsString('bg-[#0D0D0D]', $content);
        $this->assertStringContainsString('text-[#EAFFD0]', $content);
        $this->assertStringContainsString('htmlFor="sort-select"', $content);
    }

    /**
     * Test ImageGallery.jsx thumbnail frame, lightbox modal, and keyboard controls.
     */
    public function test_image_gallery_component_interface_and_theme_contracts(): void
    {
        $path = resource_path('js/Components/Portfolio/ImageGallery.jsx');
        $this->assertFileExists($path);
        $content = file_get_contents($path);

        // Thumbnail frame
        $this->assertStringContainsString('aspect-[4/3]', $content);
        $this->assertStringContainsString('bg-[#0D0D0D]', $content);
        $this->assertStringContainsString('border-[#EAFFD0]/15', $content);
        $this->assertStringContainsString('group-hover:scale-105', $content);

        // Lightbox modal container
        $this->assertStringContainsString('aspect-[16/10]', $content);
        $this->assertStringContainsString('bg-[#0D0D0D]', $content);
        $this->assertStringContainsString('e.key === \'ArrowLeft\'', $content);
        $this->assertStringContainsString('e.key === \'ArrowRight\'', $content);
    }

    /**
     * Run the empirical Node.js SSR stress harness and verify exit code 0.
     */
    public function test_empirical_node_ssr_stress_harness_executes_cleanly(): void
    {
        $harnessPath = base_path('tests/empirical_theme_m2_stress.js');
        $this->assertFileExists($harnessPath);

        $process = Process::run("node {$harnessPath}");
        $this->assertTrue(
            $process->successful(),
            "Node empirical stress harness failed with output:\n" . $process->output() . "\nError output:\n" . $process->errorOutput()
        );

        $this->assertStringContainsString('Failed: 0', $process->output());
    }
}
