<?php

use App\Http\Controllers\ScoreController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('home');
})->name('home');

Route::get('/game', function () {
    return view('game');
})->name('game');

Route::post('/scores', [ScoreController::class, 'store'])
    ->middleware('auth')
    ->name('scores.store');
