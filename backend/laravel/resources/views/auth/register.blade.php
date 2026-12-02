<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Register | Block Breaker</title>
    <link rel="stylesheet" href="{{ asset('css/auth.css') }}">
</head>
<body>
    <header class="site-header">
        <h1>BLOCK BREAKER</h1>
        <p>User: Guest</p>
    </header>

    <main class="auth-container">
        <div class="auth-card">
            <h2>REGISTER</h2>
            <p class="auth-description">ユーザー登録</p>

            <form method="POST" action="{{ route('register.store') }}" novalidate>
                @csrf

                <div class="form-group">
                    <label for="name">Name</label>
                    <input type="text" id="name" name="name" value="{{ old('name') }}" autocomplete="name">

                    @error('name')
                        <p class="form-error">{{ $message }}</p>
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
            <a href="{{ url('/game') }}">← Back to Game</a>
        </div>
    </main>
</body>
</html>
