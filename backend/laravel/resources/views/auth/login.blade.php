@extends('layouts.app')

@section('title', 'Login | Block Breaker')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/auth.css') }}">
@endsection

@section('content')
    <main class="auth-container">
        <div class="auth-card">
            <h2>LOGIN</h2>
            <p class="auth-description">ログイン</p>

            <form method="POST" action="{{ route('login.store') }}" novalidate>
                @csrf

                <div class="form-group">
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" value="{{ old('email') }}" autocomplete="email">

                    @error('email')
                        <p class="form-error">{{ $message }}</p>
                    @enderror
                </div>

                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" autocomplete="current-password">

                    @error('password')
                        <p class="form-error">{{ $message }}</p>
                    @enderror
                </div>

                <button type="submit" class="auth-button">LOGIN</button>
            </form>

            <div class="auth-links">
                <p>アカウントをお持ちでない方</p>
                <a href="{{ route('register') }}">Register</a>
            </div>
        </div>

        <div class="back-link">
            <a href="{{ route('game') }}">← Back to Game</a>
        </div>
    </main>
@endsection
