<?php
use App\Http\Controllers\StudentController;
use Illuminate\Support\Facades\Route;

Route::get('/students', [StudentController::class, 'index']);

Route::get('/', function () {
    return view('cinemax');
});

Route::get('/cinemax', function () {
    return view('cinemax');
});