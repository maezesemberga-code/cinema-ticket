<?php

use App\Http\Controllers\StudentController;
use Illuminate\Support\Facades\Route;

Route::get('/students', [StudentController::class, 'index']);

Route::view('/', 'book');                // first page: movies
Route::view('/login', 'cinemax');        // staff login
Route::redirect('/book', '/');
Route::redirect('/cinemax', '/login');
