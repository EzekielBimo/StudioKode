<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Process;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ContactComposeFormTest extends TestCase
{
    private const ALLOWED_BRAND_HEXES = [
        '#0d0d0d',
        '#224f10',
        '#eaffd0',
        '#b0e454',
    ];

    private const DISALLOWED_COLOR_UTILITY_REGEX = '/(?:^|[\s"\'`{])(?:[a-z0-9_\/\[\]=-]+:)*(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|divide|fill|stroke|from|via|to|placeholder|caret|accent|outline|shadow|decoration)-(?:(?:white|black|emerald|rose|stone|amber|teal|slate|zinc|gray|neutral|red|green|blue|indigo|purple|pink|yellow|orange|cyan|sky|violet|fuchsia)(?:-\d{2,3})?|lime-\d{2,3})(?:\/\d{1,3}|\/\[[^\]]+\])?(?=[\s"\'`}]|$)/i';

    public function test_get_contact_renders_inertia_contact_index_with_studios_and_consultation_details(): void
    {
        $response = $this->get('/contact');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Contact/Index')
            ->has('studios', 3)
            ->where('studios.0.city', 'Kyoto Atelier')
            ->where('studios.0.email', 'kyoto@studiokode.design')
            ->where('studios.1.city', 'Zurich Studio')
            ->where('studios.1.email', 'zurich@studiokode.design')
            ->where('studios.2.city', 'Melbourne Office')
            ->where('studios.2.email', 'melbourne@studiokode.design')
            ->has('consultationDetails.leadTime')
            ->has('consultationDetails.minimumScale')
        );
    }

    public function test_contact_page_removes_legacy_inquiry_and_inertia_form_references(): void
    {
        $contactJsx = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));
        $formsubmitJs = file_get_contents(resource_path('js/lib/formsubmit.js'));

        $this->assertNotFalse($contactJsx);
        $this->assertNotFalse($formsubmitJs);

        $this->assertStringNotContainsString('/inquiries', $contactJsx);
        $this->assertStringNotContainsString('useForm', $contactJsx);
        $this->assertStringNotContainsString('recentlySuccessful', $contactJsx);
        $this->assertStringNotContainsString('site_location', $contactJsx);
        $this->assertStringNotContainsString('estimated_area', $contactJsx);
        $this->assertStringNotContainsString('budget_range', $contactJsx);
        $this->assertStringNotContainsString('name="phone"', $contactJsx);

        $this->assertStringContainsString('formsubmit', $contactJsx);
        $this->assertStringContainsString('validateComposeMessage', $contactJsx);
        $this->assertStringContainsString('sendComposeMessage', $contactJsx);
        $this->assertStringContainsString('New Message', $contactJsx);
        $this->assertStringContainsString('kodelandscapestudio@gmail.com', $contactJsx);
        $this->assertStringContainsString('Your email address', $contactJsx);
        $this->assertStringContainsString('Subject', $contactJsx);
        $this->assertStringContainsString('Write your message...', $contactJsx);
        $this->assertMatchesRegularExpression('/\breadOnly\b|\bdisabled\b/', $contactJsx);

        $this->assertStringContainsString('https://formsubmit.co/ajax/kodelandscapestudio@gmail.com', $formsubmitJs);
    }

    public function test_contact_page_strictly_adheres_to_four_color_palette_and_antislop_rules(): void
    {
        $contactJsx = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));
        $this->assertNotFalse($contactJsx);

        preg_match_all('/#([0-9a-fA-F]{3,8})\b/', $contactJsx, $hexMatches);
        foreach ($hexMatches[0] as $hex) {
            $this->assertContains(
                strtolower($hex),
                self::ALLOWED_BRAND_HEXES,
                "Disallowed hex color [{$hex}] found in Contact/Index.jsx"
            );
        }

        $this->assertDoesNotMatchRegularExpression('/rgba\s*\(\s*(?!13,\s*13,\s*13|34,\s*79,\s*16|234,\s*255,\s*208|176,\s*228,\s*84)/i', $contactJsx);
        $this->assertDoesNotMatchRegularExpression(self::DISALLOWED_COLOR_UTILITY_REGEX, $contactJsx);
        $this->assertDoesNotMatchRegularExpression('/\bfont-mono\b/', $contactJsx);
        $this->assertStringNotContainsString('backdrop-blur', $contactJsx);
        $this->assertStringNotContainsString('w-screen', $contactJsx);
        $this->assertStringNotContainsString('—', $contactJsx);
        $this->assertStringNotContainsString('border-b-2', $contactJsx);
        $this->assertStringNotContainsString('border-b-4', $contactJsx);

        $this->assertStringContainsString('PublicLayout', $contactJsx);
        $this->assertStringContainsString('max-w-7xl', $contactJsx);
        $this->assertStringContainsString('grid-cols-1 lg:grid-cols-12 gap-16', $contactJsx);
        $this->assertStringContainsString('border-b', $contactJsx);
        $this->assertStringContainsString('rounded-full', $contactJsx);
        $this->assertStringContainsString('duration-300', $contactJsx);
        $this->assertStringContainsString('ease-out', $contactJsx);
        $this->assertStringContainsString('min-h-[44px]', $contactJsx);
        $this->assertStringContainsString('focus-visible:ring-[#B0E454]', $contactJsx);
    }

    public function test_node_formsubmit_mock_and_compose_ssr_suite_passes(): void
    {
        $scriptPath = base_path('tests/formsubmit_mock.test.mjs');
        $this->assertFileExists($scriptPath);

        $result = Process::path(base_path())
            ->timeout(60)
            ->run('node --test ' . escapeshellarg($scriptPath));

        $this->assertTrue(
            $result->successful(),
            "Node mocked-fetch/SSR suite failed (exit {$result->exitCode()}):\n"
            . $result->output()
            . "\n"
            . $result->errorOutput()
        );
    }
}
