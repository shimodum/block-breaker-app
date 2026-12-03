@extends('layouts.app')

@section('title', 'Block Breaker')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/game.css') }}">
@endsection

@section('content')
    <main class="game-container">
        <div class="game-info">
            <p>SCORE: <span id="score">0</span></p>
            <p>LIFE: <span id="lives">♥♥♥</span></p>
        </div>

        <canvas id="gameCanvas" width="480" height="320"></canvas>

        <div class="start-area">
            <button id="startButton" type="button">START</button>
        </div>

        <div class="game-instructions">
            <p class="instructions-title">操作方法</p>

            <p>← → キー または マウス：パドル移動</p>
            <p>Spaceキー：一時停止・再開</p>
            <p>Rキー：リスタート</p>
        </div>
    </main>
@endsection

@section('scripts')
    <script src="{{ asset('js/game.js') }}"></script>
@endsection
