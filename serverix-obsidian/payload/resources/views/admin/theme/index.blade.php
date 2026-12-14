@extends('layouts.admin')

@section('title')
    Theme
@endsection

@section('content-header')
    <h1>Theme<small>Customize the colors and branding used across the client area.</small></h1>
    <ol class="breadcrumb">
        <li><a href="{{ route('admin.index') }}">Admin</a></li>
        <li class="active">Theme</li>
    </ol>
@endsection

@section('content')
    <div
        id="theme-settings"
        data-theme="{{ json_encode($theme) }}"
        data-defaults="{{ json_encode($defaults) }}"
    ></div>
@endsection

@section('footer-scripts')
    @parent
    {!! $asset->js('admin.js') !!}
@endsection
