@extends('layouts.app')

@section('title', 'Register | Block Breaker')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/auth.css') }}">
@endsection

@section('content')
    <main class="auth-container">
        <div class="auth-card">
            <h2>REGISTER</h2>
            <p class="auth-description">ユーザー登録</p>

            <form method="POST" action="{{ route('register.store') }}" novalidate>
                @csrf

                <div class="form-group">
                    <label for="name">Name</label>
                    <input type="text" id="name" name="name" value="{{ old('name') }}" autocomplete="name" maxlength="20">

                    @error('name')
                        <p class="form-error">{{ $message }}</p>
                    @else
                        <p class="form-hint">20文字以内で入力してください</p>
                    @enderror
                </div>

                <div class="form-group">
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" value="{{ old('email') }}" autocomplete="email">

                    @error('email')
                        <p class="form-error">{{ $message }}</p>
                    @enderror
                </div>

                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" autocomplete="new-password">

                    @error('password')
                        <p class="form-error">{{ $message }}</p>
                    @else
                        <p class="form-hint">8文字以上で入力してください</p>
                    @enderror
                </div>

                <div class="form-group">
                    <label for="password_confirmation">Confirm Password</label>
                    <input type="password" id="password_confirmation" name="password_confirmation" autocomplete="new-password">
                </div>

                <button type="submit" class="auth-button">REGISTER</button>
            </form>

            <div class="auth-links">
                <p>すでにアカウントをお持ちの方</p>
                <a href="{{ route('login') }}">Login</a>
            </div>
        </div>

        <div class="back-link">
            <a href="{{ route('game') }}">← Back to Game</a>
        </div>
    </main>
@endsection
