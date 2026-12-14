<?php

namespace Pterodactyl\Services\Theme;

use Psr\Log\LoggerInterface;
use Illuminate\Http\UploadedFile;
use Pterodactyl\Exceptions\Service\Theme\LogoUploadException;
use Pterodactyl\Contracts\Repository\SettingsRepositoryInterface;
use Symfony\Component\HttpFoundation\File\Exception\FileException;

class ThemeSettingsService
{
    public const PREFIX = 'settings::theme:';

    public const LOGO_DIRECTORY = 'assets/branding';

    public const DEFAULTS = [
        'primary_color' => '#8B5CF6',
        'accent_color' => '#C026D3',
        'dark_mode_level' => 35,
        'logo_url' => '',
        'logo_height' => '36px',
        'logo_max_width' => '180px',
        'terminal_prompt' => 'serverix@cloud~',
    ];

    private const RAMP = [
        50 => 0.88,
        100 => 0.75,
        200 => 0.60,
        300 => 0.42,
        400 => 0.20,
        500 => 0.0,
        600 => -0.12,
        700 => -0.26,
        800 => -0.40,
        900 => -0.55,
    ];

    private const SURFACES = [950 => 3.9, 900 => 6.1, 850 => 6.7, 800 => 8.6, 700 => 12.0];

    private ?array $resolved = null;

    public function __construct(
        private SettingsRepositoryInterface $settings,
        private LoggerInterface $log,
    ) {
    }

    public function all(): array
    {
        if ($this->resolved !== null) {
            return $this->resolved;
        }

        if (config('pterodactyl.load_environment_only', false)) {
            return $this->resolved = $this->cast(self::DEFAULTS);
        }

        try {
            $stored = array_map(
                fn (string $key) => $this->settings->get(self::PREFIX . $key, self::DEFAULTS[$key]),
                array_combine(array_keys(self::DEFAULTS), array_keys(self::DEFAULTS)),
            );
        } catch (\Throwable $exception) {
            $this->log->notice('Theme settings could not be read, rendering with defaults.', [
                'exception' => $exception->getMessage(),
            ]);

            return $this->resolved = $this->cast(self::DEFAULTS);
        }

        return $this->resolved = $this->cast($stored);
    }

    public function update(array $values): array
    {
        foreach (array_intersect_key($values, self::DEFAULTS) as $key => $value) {
            $this->settings->set(self::PREFIX . $key, (string) $value);
        }

        $this->resolved = null;

        return $this->all();
    }

    public function reset(): array
    {
        foreach (array_keys(self::DEFAULTS) as $key) {
            $this->settings->forget(self::PREFIX . $key);
        }

        $this->resolved = null;

        return $this->all();
    }

    public function storeLogo(UploadedFile $file): array
    {
        $directory = public_path(self::LOGO_DIRECTORY);

        if ((!is_dir($directory) && !@mkdir($directory, 0755, true)) || !is_writable($directory)) {
            throw LogoUploadException::directoryNotWritable($directory);
        }

        $extension = strtolower($file->getClientOriginalExtension() ?: $file->guessExtension() ?: 'png');
        $name = sprintf('logo-%d.%s', time(), $extension);
        $previous = $this->all()['logo_url'];

        try {
            $file->move($directory, $name);
        } catch (FileException $exception) {
            throw LogoUploadException::moveFailed($file->getClientOriginalName(), $exception);
        }

        $this->update(['logo_url' => '/' . self::LOGO_DIRECTORY . '/' . $name]);
        $this->deleteUploadedLogo($previous);

        return $this->all();
    }

    public function variables(?array $theme = null): array
    {
        $theme ??= $this->all();

        return [
            ...$this->ramp('primary', $theme['primary_color']),
            ...$this->ramp('accent', $theme['accent_color']),
            ...$this->surfaces($theme['primary_color'], $theme['dark_mode_level']),
        ];
    }

    public function stylesheet(?array $theme = null): string
    {
        $vars = $this->variables($theme);

        return ':root{' . implode('', array_map(fn ($prop, $value) => "$prop:$value;", array_keys($vars), $vars)) . '}';
    }

    private function cast(array $values): array
    {
        return [
            'primary_color' => $this->hex($values['primary_color'], self::DEFAULTS['primary_color']),
            'accent_color' => $this->hex($values['accent_color'], self::DEFAULTS['accent_color']),
            'dark_mode_level' => max(0, min(100, (int) $values['dark_mode_level'])),
            'logo_url' => (string) $values['logo_url'],
            'logo_height' => $this->pixels($values['logo_height'], self::DEFAULTS['logo_height']),
            'logo_max_width' => $this->pixels($values['logo_max_width'], self::DEFAULTS['logo_max_width']),
            'terminal_prompt' => $this->prompt($values['terminal_prompt']),
        ];
    }

    private function deleteUploadedLogo(string $path): void
    {
        if (!str_starts_with($path, '/' . self::LOGO_DIRECTORY . '/')) {
            return;
        }

        $file = public_path(self::LOGO_DIRECTORY . '/' . basename($path));

        if (is_file($file)) {
            unlink($file);
        }
    }

    private function pixels(mixed $value, string $fallback): string
    {
        if (!is_scalar($value) || !preg_match('/^(\d{1,4})(px)?$/', trim((string) $value), $matches)) {
            return $fallback;
        }

        return max(1, min(1000, (int) $matches[1])) . 'px';
    }

    private function prompt(mixed $value): string
    {
        $value = is_string($value) ? trim(preg_replace('/[\x00-\x1F\x7F]/u', '', $value)) : '';

        return $value === '' ? self::DEFAULTS['terminal_prompt'] : mb_substr($value, 0, 32);
    }

    private function hex(mixed $value, string $fallback): string
    {
        if (!is_string($value) || !preg_match('/^#?([0-9a-f]{6})$/i', trim($value), $matches)) {
            return strtoupper($fallback);
        }

        return '#' . strtoupper($matches[1]);
    }

    private function ramp(string $name, string $hex): array
    {
        [$r, $g, $b] = $this->rgb($hex);

        $ramp = [];
        foreach (self::RAMP as $stop => $amount) {
            $ramp["--color-$name-$stop"] = sprintf('%d %d %d', $this->mix($r, $amount), $this->mix($g, $amount), $this->mix($b, $amount));
        }

        return $ramp;
    }

    private function surfaces(string $hex, int $level): array
    {
        $hue = $this->hue($hex);
        $scale = 0.35 + ($level / 100) * 1.85;

        $surfaces = [];
        foreach (self::SURFACES as $stop => $lightness) {
            $surfaces["--color-surface-$stop"] = implode(' ', $this->hslToRgb($hue, 18, $lightness * $scale));
        }

        return $surfaces;
    }

    private function mix(int $channel, float $amount): int
    {
        $mixed = $amount >= 0 ? $channel + (255 - $channel) * $amount : $channel * (1 + $amount);

        return (int) round(max(0, min(255, $mixed)));
    }

    private function rgb(string $hex): array
    {
        $value = hexdec(ltrim($hex, '#'));

        return [($value >> 16) & 255, ($value >> 8) & 255, $value & 255];
    }

    private function hue(string $hex): float
    {
        [$r, $g, $b] = array_map(fn (int $channel) => $channel / 255.0, $this->rgb($hex));

        $max = max($r, $g, $b);
        $delta = $max - min($r, $g, $b);

        if ($delta == 0.0) {
            return 240.0;
        }

        $sector = match ($max) {
            $r => fmod(($g - $b) / $delta, 6),
            $g => ($b - $r) / $delta + 2,
            default => ($r - $g) / $delta + 4,
        };

        return fmod($sector * 60 + 360, 360);
    }

    private function hslToRgb(float $h, float $s, float $l): array
    {
        $chroma = (1 - abs(2 * $l / 100 - 1)) * ($s / 100);
        $x = $chroma * (1 - abs(fmod($h / 60, 2) - 1));
        $m = $l / 100 - $chroma / 2;

        [$r, $g, $b] = match ((int) floor($h / 60) % 6) {
            0 => [$chroma, $x, 0],
            1 => [$x, $chroma, 0],
            2 => [0, $chroma, $x],
            3 => [0, $x, $chroma],
            4 => [$x, 0, $chroma],
            default => [$chroma, 0, $x],
        };

        return array_map(fn (float|int $channel) => (int) round(($channel + $m) * 255), [$r, $g, $b]);
    }
}
