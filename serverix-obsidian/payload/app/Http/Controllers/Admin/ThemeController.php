<?php

namespace Pterodactyl\Http\Controllers\Admin;

use Illuminate\View\View;
use Pterodactyl\Http\Controllers\Controller;
use Pterodactyl\Services\Theme\ThemeSettingsService;

class ThemeController extends Controller
{
    public function __construct(private ThemeSettingsService $theme)
    {
    }

    public function index(): View
    {
        return view('admin.theme.index', [
            'theme' => $this->theme->all(),
            'defaults' => ThemeSettingsService::DEFAULTS,
        ]);
    }
}
