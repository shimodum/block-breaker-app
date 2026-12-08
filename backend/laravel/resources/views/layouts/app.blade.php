<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Block Breaker')</title>

    <link rel="stylesheet" href="{{ asset('css/common.css') }}">

    @yield('styles')
</head>
<body>
    @include('partials.header')

    @yield('content')

    @yield('scripts')
</body>
</html>
