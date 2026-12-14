import React from 'react';
import ReactDOM from 'react-dom';
import ThemeSettings from '@/components/admin/ThemeSettings';
import { DEFAULT_THEME, PanelTheme } from '@/theme/palette';
import '@/assets/tailwind-admin.css';

const readPayload = (json: string | undefined, fallback: PanelTheme): PanelTheme => {
    try {
        return json ? { ...fallback, ...JSON.parse(json) } : fallback;
    } catch (error) {
        console.error('Unable to read the theme payload rendered into the page.', error);

        return fallback;
    }
};

const mount = document.getElementById('theme-settings');

if (mount) {
    const defaults = readPayload(mount.dataset.defaults, DEFAULT_THEME);

    document.body.classList.add('pt-theme-editor');
    document.documentElement.classList.add('dark');

    ReactDOM.render(<ThemeSettings initial={readPayload(mount.dataset.theme, defaults)} defaults={defaults} />, mount);
}
