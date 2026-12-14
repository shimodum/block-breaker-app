@extends('layouts.app')

@section('title', 'Block Breaker')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/game.css') }}">
@endsection

@section('content')
    <main
        class="game-container"
        id="gameContainer"
        data-authenticated="{{ auth()->check() ? 'true' : 'false' }}"
        data-score-url="{{ route('scores.store') }}"
    >
        <div class="game-info">
            <p>SCORE: <span id="score">0</span></p>
            <p>LIFE: <span id="lives">♥♥♥</span></p>
        </div>

        <canvas id="gameCanvas" width="480" height="320"></canvas>

        <p id="scoreSaveStatus" class="score-save-status" role="status"></p>

        <div class="start-area">
            <button id="startButton" type="button">START</button>
        </div>

        <div id="gameEndActions" class="game-end-actions" hidden>
            <button id="restartButton" type="button" class="restart-button">
                RESTART
            </button>

            <a href="{{ route('ranking') }}" class="ranking-button">
                RANKING
            </a>

            <a href="{{ route('home') }}" class="home-button">
                BACK TO HOME
            </a>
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
