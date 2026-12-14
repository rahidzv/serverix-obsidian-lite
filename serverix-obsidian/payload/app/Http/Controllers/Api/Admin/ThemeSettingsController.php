<?php

namespace Pterodactyl\Http\Controllers\Api\Admin;

use Illuminate\Http\JsonResponse;
use Pterodactyl\Http\Controllers\Controller;
use Pterodactyl\Services\Theme\ThemeSettingsService;
use Pterodactyl\Http\Requests\Admin\ThemeLogoFormRequest;
use Pterodactyl\Http\Requests\Admin\ThemeSettingsFormRequest;

class ThemeSettingsController extends Controller
{
    public function __construct(private ThemeSettingsService $theme)
    {
    }

    public function index(): JsonResponse
    {
        return new JsonResponse($this->payload());
    }

    public function update(ThemeSettingsFormRequest $request): JsonResponse
    {
        $this->theme->update($request->normalize());

        return new JsonResponse($this->payload());
    }

    public function logo(ThemeLogoFormRequest $request): JsonResponse
    {
        $this->theme->storeLogo($request->file('logo'));

        return new JsonResponse($this->payload());
    }

    public function destroy(): JsonResponse
    {
        $this->theme->reset();

        return new JsonResponse($this->payload());
    }

    private function payload(): array
    {
        $theme = $this->theme->all();

        return [
            'theme' => $theme,
            'defaults' => ThemeSettingsService::DEFAULTS,
            'variables' => $this->theme->variables($theme),
        ];
    }
}
