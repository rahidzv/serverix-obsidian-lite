<?php

namespace Pterodactyl\Http\ViewComposers;

use Illuminate\View\View;
use Psr\Log\LoggerInterface;
use Pterodactyl\Services\Helpers\AssetHashService;
use Pterodactyl\Services\Theme\ThemeSettingsService;

class AssetComposer
{
    private static bool $themeFailureReported = false;

    public function __construct(
        private AssetHashService $assetHashService,
        private LoggerInterface $log,
    ) {
    }

    public function compose(View $view): void
    {
        $view->with('asset', $this->assetHashService);
        $view->with('panelTheme', $this->theme());
        $view->with('siteConfiguration', [
            'name' => config('app.name') ?? 'Pterodactyl',
            'locale' => config('app.locale') ?? 'en',
            'recaptcha' => [
                'enabled' => config('recaptcha.enabled', false),
                'siteKey' => config('recaptcha.website_key') ?? '',
            ],
        ]);
    }

    private function theme(): array
    {
        try {
            $service = app(ThemeSettingsService::class);
            $settings = $service->all();

            return ['settings' => $settings, 'css' => $service->stylesheet($settings)];
        } catch (\Throwable $exception) {
            if (!self::$themeFailureReported) {
                self::$themeFailureReported = true;
                $this->log->warning('Panel theme could not be resolved, rendering without it.', [
                    'exception' => $exception->getMessage(),
                    'class' => $exception::class,
                ]);
            }

            return ['settings' => [], 'css' => ''];
        }
    }
}
