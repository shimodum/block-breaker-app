<header class="site-header">
    <h1>
        <a href="{{ route('home') }}">BLOCK BREAKER</a>
    </h1>

    <div class="header-actions">
        @auth
            <p>User: {{ Auth::user()->name }}</p>

            <form method="POST" action="{{ route('logout') }}">
                @csrf

                <button type="submit" class="logout-button">
                    Logout
                </button>
            </form>
        @endauth

        @guest
            <p>User: Guest</p>

            <a href="{{ route('login') }}">Login</a>
            <a href="{{ route('register') }}">Register</a>
        @endguest
    </div>
</header>
