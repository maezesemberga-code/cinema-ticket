<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }

    public function test_movie_booking_page_renders_the_booking_interface(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('Book Your Movie Ticket');
        $response->assertSee('id="movieGrid"', false);
    }

    public function test_staff_login_page_renders_the_cinemax_interface(): void
    {
        $response = $this->get('/login');

        $response->assertOk();
        $response->assertSee('WELCOME BACK!');
        $response->assertSee('cinemax-movies.js', false);
        $response->assertSee('class="login-link back-link"', false);
        $response->assertSee('css/back.css', false);
    }

    public function test_legacy_booking_url_redirects_to_the_home_page(): void
    {
        $response = $this->get('/book');

        $response->assertRedirect('/');
    }

    public function test_legacy_cinemax_url_redirects_to_the_login_page(): void
    {
        $response = $this->get('/cinemax');

        $response->assertRedirect('/login');
    }
}
