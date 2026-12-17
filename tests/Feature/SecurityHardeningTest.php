<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_pages_include_security_headers(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
        $response->assertHeader('Cross-Origin-Opener-Policy', 'same-origin');
        $this->assertFalse($response->headers->has('X-Powered-By'));

        if (!file_exists(public_path('hot'))) {
            $csp = (string) $response->headers->get('Content-Security-Policy');
            $this->assertStringContainsString("default-src 'self'", $csp);
            $this->assertStringContainsString("frame-ancestors 'self'", $csp);
            $this->assertStringContainsString("object-src 'none'", $csp);
            $this->assertStringContainsString('https://formsubmit.co', $csp);
        }
    }

    public function test_admin_login_rate_limits_after_five_failed_attempts(): void
    {
        $email = 'ratelimit-check@studiokode.com';
        $throttleKey = strtolower($email) . '|127.0.0.1';
        RateLimiter::clear($throttleKey);

        for ($i = 0; $i < 5; $i++) {
            $res = $this->from('/admin/login')->post('/admin/login', [
                'email' => $email,
                'password' => 'wrong-pass',
            ]);
            $res->assertRedirect('/admin/login');
            $res->assertSessionHasErrors('email');
        }

        $locked = $this->from('/admin/login')->post('/admin/login', [
            'email' => $email,
            'password' => 'wrong-pass',
        ]);
        $locked->assertRedirect('/admin/login');
        $locked->assertSessionHasErrors('email');
        $errorMessage = (string) session('errors')->first('email');
        $this->assertStringContainsString('Terlalu banyak percobaan login', $errorMessage);

        RateLimiter::clear($throttleKey);
    }

    public function test_artisan_migrate_rejects_unauthorized_requests(): void
    {
        $this->get('/artisan/migrate')->assertStatus(403);
        $this->get('/artisan/migrate?key=wrong-key')->assertStatus(403);
    }
}
