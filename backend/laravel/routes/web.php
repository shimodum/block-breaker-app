<?php

use App\Http\Controllers\RankingController;
use App\Http\Controllers\ScoreController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('home');
})->name('home');

Route::get('/game', function () {
    return view('game');
})->name('game');

Route::get('/ranking', [RankingController::class, 'index'])
    ->name('ranking');

Route::post('/scores', [ScoreController::class, 'store'])
    ->middleware('auth')
    ->name('scores.store');
