<?php

namespace Tests\Feature\E2E;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Contracts\Process\ProcessResult;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Process;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use Tests\TestCase;

abstract class E2ETestCase extends TestCase
{
    use RefreshDatabase;

    public const ALLOWED_BRAND_HEXES = [
        '#0D0D0D',
        '#224F10',
        '#EAFFD0',
        '#B0E454',
    ];

    public const ALLOWED_BRAND_RGB_TUPLES = [
        '13,13,13',
        '34,79,16',
        '234,255,208',
        '176,228,84',
    ];

    public const LEGACY_HEX_TOKENS = [
        '#0B0E0C',
        '#F4F6F0',
        '#F4F2ED',
        '#F5F2EB',
        '#F9F8F6',
        '#E6E2DD',
        '#1C3024',
        '#1C2A21',
        '#142018',
        '#121814',
        '#0E1310',
        '#080B09',
        '#152319',
        '#16221A',
        '#23382B',
        '#283C2F',
        '#284433',
        '#88B896',
        '#A8B0A6',
        '#C4C9C3',
        '#C5C8C0',
        '#A7ACA0',
        '#7C8375',
        '#34D399',
        '#6EE7B7',
        '#A7F3D0',
        '#FB7185',
        '#FECDD3',
        '#4C0519',
        '#1A1A1A',
        '#6E6B65',
        '#D8D3CD',
    ];

    public const LEGACY_RGBA_PATTERNS = [
        'rgba(20, 32, 24',
        'rgba(20,32,24',
        'rgba(14, 19, 16',
        'rgba(14,19,16',
        'rgba(16, 185, 129',
        'rgba(16,185,129',
        'rgba(244, 246, 240',
        'rgba(244,246,240',
        'rgba(136, 184, 150',
        'rgba(136,184,150',
    ];

    public const DISALLOWED_COLOR_UTILITY_REGEX = '/(?:^|[\s"\'`{])(?:[a-z0-9_\/\[\]=-]+:)*(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|divide|fill|stroke|from|via|to|placeholder|caret|accent|outline|shadow|decoration)-(?:(?:white|black|emerald|rose|stone|amber|teal|slate|zinc|gray|neutral|red|green|blue|indigo|purple|pink|yellow|orange|cyan|sky|violet|fuchsia)(?:-\d{2,3})?|lime-\d{2,3})(?:\/\d{1,3}|\/\[[^\]]+\])?(?=[\s"\'`}]|$)/i';

    protected User $adminUser;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Seed complete idempotent StudioKode dataset into in-memory SQLite
        $this->seed(DatabaseSeeder::class);

        // 2. Provision or retrieve admin account
        $this->adminUser = User::firstWhere('email', 'admin@studiokode.com') ?? User::factory()->create([
            'name' => 'StudioKode Administrator',
            'email' => 'admin@studiokode.com',
        ]);
    }

    /**
     * Helper to perform an Inertia-aware GET request with standard headers.
     */
    protected function getInertia(string $uri, array $headers = [])
    {
        return $this->withHeaders(array_merge([
            'X-Requested-With' => 'XMLHttpRequest',
        ], $headers))->get($uri);
    }

    /**
     * Helper to assert that a string contains all 4 official StudioKode brand hex tokens.
     */
    protected function assertContainsRedesignTokens(string $content, string $messagePrefix = ''): void
    {
        $prefix = $messagePrefix ? "[$messagePrefix] " : '';
        $this->assertStringContainsString('#0D0D0D', $content, "{$prefix}Must include Jet Black (#0D0D0D)");
        $this->assertStringContainsString('#224F10', $content, "{$prefix}Must include Forest Green (#224F10)");
        $this->assertStringContainsString('#B0E454', $content, "{$prefix}Must include Lime Green (#B0E454)");
        $this->assertStringContainsString('#EAFFD0', $content, "{$prefix}Must include Soft Ivory (#EAFFD0)");
    }

    /**
     * Assert that a file/markup snippet uses strictly the 4 official brand colors
     * with zero legacy hex tokens, zero legacy rgba tints, and zero disallowed Tailwind color utilities.
     */
    protected function assertUsesOnlyFourBrandColors(string $content, string $label): void
    {
        $lowerContent = strtolower($content);

        foreach (self::LEGACY_HEX_TOKENS as $legacyHex) {
            $this->assertStringNotContainsString(
                strtolower($legacyHex),
                $lowerContent,
                "[{$label}] Must not contain legacy hex token {$legacyHex}."
            );
        }

        foreach (self::LEGACY_RGBA_PATTERNS as $legacyRgba) {
            $this->assertStringNotContainsString(
                strtolower($legacyRgba),
                $lowerContent,
                "[{$label}] Must not contain legacy rgba tint {$legacyRgba}."
            );
        }

        if (preg_match_all(self::DISALLOWED_COLOR_UTILITY_REGEX, $content, $matches)) {
            $unique = array_values(array_unique(array_map('trim', $matches[0])));
            $this->fail("[{$label}] Contains disallowed non-brand Tailwind color utilities: " . implode(', ', $unique));
        }

        $offBrandHexes = [];
        if (preg_match_all('/(?<!href=["\'])(?:\[|:\s*|[\'"])(#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?|#[0-9a-fA-F]{3})\b/', $content, $hexMatches)) {
            foreach ($hexMatches[1] as $hex) {
                $upper = strtoupper($hex);
                if (!in_array($upper, self::ALLOWED_BRAND_HEXES, true)) {
                    $offBrandHexes[] = $hex;
                }
            }
        }
        if (preg_match_all('/(?<!href=["\'])content="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/i', $content, $metaHexMatches)) {
            foreach ($metaHexMatches[1] as $hex) {
                $upper = strtoupper($hex);
                if (!in_array($upper, self::ALLOWED_BRAND_HEXES, true)) {
                    $offBrandHexes[] = $hex;
                }
            }
        }
        if ($offBrandHexes !== []) {
            $this->fail("[{$label}] Contains non-brand hex color literals: " . implode(', ', array_values(array_unique($offBrandHexes))));
        }

        $offBrandColorFns = [];
        if (preg_match_all('/\b(rgba?|hsla?)\(\s*([^)]+)\)/i', $content, $fnMatches, PREG_SET_ORDER)) {
            foreach ($fnMatches as $match) {
                $fn = strtolower($match[1]);
                if (str_starts_with($fn, 'hsl')) {
                    $offBrandColorFns[] = $match[0];
                    continue;
                }
                $parts = preg_split('/[\s,\/]+/', trim($match[2]), -1, PREG_SPLIT_NO_EMPTY);
                if (count($parts) < 3 || !is_numeric($parts[0]) || !is_numeric($parts[1]) || !is_numeric($parts[2])) {
                    $offBrandColorFns[] = $match[0];
                    continue;
                }
                $tuple = ((int) $parts[0]) . ',' . ((int) $parts[1]) . ',' . ((int) $parts[2]);
                if (!in_array($tuple, self::ALLOWED_BRAND_RGB_TUPLES, true)) {
                    $offBrandColorFns[] = $match[0];
                }
            }
        }
        if ($offBrandColorFns !== []) {
            $this->fail("[{$label}] Contains non-brand rgb/rgba/hsl color functions: " . implode(', ', array_values(array_unique($offBrandColorFns))));
        }
    }

    /**
     * Recursively collect all .jsx files under resources/js.
     *
     * @return array<int, string>
     */
    protected function allJsxFiles(): array
    {
        $files = [];
        $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(resource_path('js')));
        foreach ($iterator as $fileInfo) {
            if ($fileInfo->isFile() && $fileInfo->getExtension() === 'jsx') {
                $files[] = $fileInfo->getPathname();
            }
        }
        sort($files);

        return $files;
    }

    /**
     * Run a specific suite in tests/empirical_e2e_runner.mjs under strict network isolation.
     */
    protected function runNodeE2ESuite(string $suite): ProcessResult
    {
        $runnerPath = base_path('tests/empirical_e2e_runner.mjs');

        return Process::path(base_path())
            ->timeout(60)
            ->run('node ' . escapeshellarg($runnerPath) . ' --suite=' . escapeshellarg($suite));
    }

    /**
     * Run a Node E2E suite and assert exit code 0 with clear failure output.
     */
    protected function assertNodeE2ESuitePasses(string $suite): void
    {
        $result = $this->runNodeE2ESuite($suite);

        $this->assertTrue(
            $result->successful(),
            "Node E2E suite [--suite={$suite}] failed (exit {$result->exitCode()}):\n"
            . $result->output()
            . ($result->errorOutput() ? "\nSTDERR:\n" . $result->errorOutput() : '')
        );
    }
}
