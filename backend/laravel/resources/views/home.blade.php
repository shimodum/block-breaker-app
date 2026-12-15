@extends('layouts.app')

@section('title', 'Home | Block Breaker')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/home.css') }}">
@endsection

@section('content')
    <main class="home-container">
        <div class="home-illustration" aria-hidden="true">
            <div class="illustration-bricks">
                @for ($row = 0; $row < 5; $row++)
                    @for ($col = 0; $col < 8; $col++)
                        <div @class([
                            'illustration-brick',
                            'row-' . $row,
                            'is-broken' => ($row === 3 && $col === 4)
                                || ($row === 4 && $col >= 3 && $col <= 5),
                        ])></div>
                    @endfor
                @endfor
            </div>

            <div class="illustration-ball"></div>

            <div class="illustration-paddle"></div>
        </div>
        <h2 class="home-title">BLOCK BREAKER</h2>

        <div class="home-actions">
            <a href="{{ route('game') }}" class="play-button">
                PLAY GAME
            </a>

            <a href="{{ route('ranking') }}" class="ranking-button">
                RANKING
            </a>
        </div>

        @guest
            <p class="home-message">
                ログインするとスコアを保存できます。
            </p>
        @endguest
    </main>
@endsection
