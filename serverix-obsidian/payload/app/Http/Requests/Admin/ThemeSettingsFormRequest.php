<?php

namespace Pterodactyl\Http\Requests\Admin;

class ThemeSettingsFormRequest extends AdminFormRequest
{
    public function rules(): array
    {
        return [
            'primary_color' => 'required|string|regex:/^#?[0-9a-fA-F]{6}$/',
            'accent_color' => 'required|string|regex:/^#?[0-9a-fA-F]{6}$/',
            'dark_mode_level' => 'required|integer|between:0,100',
            'logo_url' => 'nullable|string|max:255',
            'logo_height' => 'required|string|max:8',
            'logo_max_width' => 'required|string|max:8',
            'terminal_prompt' => 'required|string|max:32',
        ];
    }

    public function attributes(): array
    {
        return [
            'primary_color' => 'Primary Color',
            'accent_color' => 'Accent Color',
            'dark_mode_level' => 'Background Darkness',
            'logo_url' => 'Logo URL',
            'logo_height' => 'Logo Height',
            'logo_max_width' => 'Maximum Logo Width',
            'terminal_prompt' => 'Terminal Prompt',
        ];
    }
}
