@extends('layouts.app')

@section('title', 'Ranking | Block Breaker')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/ranking.css') }}">
@endsection

@section('content')
    <main class="ranking-container">
        <h2 class="ranking-title">🏆 RANKING</h2>
        <p class="ranking-subtitle">TOP 10 PLAYERS</p>

        @if ($hasError)
            <p class="ranking-error">
                ランキングを取得できませんでした。時間をおいて再度お試しください。
            </p>
        @elseif (empty($rankings))
            <p class="ranking-empty">
                まだスコアが登録されていません。
            </p>
        @else
            <table class="ranking-table">
                <thead>
                    <tr>
                        <th scope="col">RANK</th>
                        <th scope="col">PLAYER</th>
                        <th scope="col">BEST SCORE</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($rankings as $ranking)
                        <tr class="rank-{{ $ranking['rank'] }}">
                            <td>
                                @if ($ranking['rank'] === 1)
                                    <span aria-hidden="true">🥇</span>
                                @elseif ($ranking['rank'] === 2)
                                    <span aria-hidden="true">🥈</span>
                                @elseif ($ranking['rank'] === 3)
                                    <span aria-hidden="true">🥉</span>
                                @endif

                                {{ $ranking['rank'] }}
                            </td>
                            <td>{{ $ranking['name'] }}</td>
                            <td>{{ $ranking['score'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @endif

        <div class="ranking-actions">
            <a href="{{ route('game') }}" class="play-button">
                PLAY GAME
            </a>

            <a href="{{ route('home') }}" class="home-button">
                BACK TO HOME
            </a>
        </div>
    </main>
@endsection
