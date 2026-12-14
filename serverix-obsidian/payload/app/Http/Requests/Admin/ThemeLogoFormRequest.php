<?php

namespace Pterodactyl\Http\Requests\Admin;

class ThemeLogoFormRequest extends AdminFormRequest
{
    public function rules(): array
    {
        return [
            'logo' => 'required|file|mimes:png,jpg,jpeg,svg,webp,gif,ico|max:2048',
        ];
    }

    public function attributes(): array
    {
        return [
            'logo' => 'Logo',
        ];
    }
}
