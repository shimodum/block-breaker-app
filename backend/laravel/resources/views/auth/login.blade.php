<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login | Block Breaker</title>
    <link rel="stylesheet" href="{{ asset('css/auth.css') }}">
</head>
<body>
    <header class="site-header">
        <h1>BLOCK BREAKER</h1>
        <p>User: Guest</p>
    </header>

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
            <a href="{{ url('/game') }}">← Back to Game</a>
        </div>
    </main>
</body>
</html>
