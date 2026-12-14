export interface PanelTheme {
    primary_color: string;
    accent_color: string;
    dark_mode_level: number;
    logo_url: string;
    logo_height: string;
    logo_max_width: string;
    terminal_prompt: string;
}

export type ThemeMode = 'dark' | 'light';

export const MODE_STORAGE_KEY = 'serverix_theme_mode';

export const DEFAULT_THEME: PanelTheme = {
    primary_color: '#8B5CF6',
    accent_color: '#C026D3',
    dark_mode_level: 35,
    logo_url: '',
    logo_height: '36px',
    logo_max_width: '180px',
    terminal_prompt: 'serverix@cloud~',
};

export const presets = [
    {
        name: 'Violet Obsidian',
        description: 'Deep obsidian with a violet to magenta accent.',
        theme: DEFAULT_THEME,
    },
    {
        name: 'Deep Blue',
        description: 'Cool navy surfaces with an electric blue highlight.',
        theme: { ...DEFAULT_THEME, primary_color: '#3B82F6', accent_color: '#06B6D4', dark_mode_level: 42 },
    },
    {
        name: 'Cyberpunk Cyan',
        description: 'Near black backgrounds with neon cyan and pink.',
        theme: { ...DEFAULT_THEME, primary_color: '#22D3EE', accent_color: '#F472B6', dark_mode_level: 18 },
    },
    {
        name: 'Emerald Dark',
        description: 'Muted green tones for a calmer control panel.',
        theme: { ...DEFAULT_THEME, primary_color: '#10B981', accent_color: '#84CC16', dark_mode_level: 30 },
    },
    {
        name: 'Crimson',
        description: 'High contrast red and amber over charcoal.',
        theme: { ...DEFAULT_THEME, primary_color: '#EF4444', accent_color: '#F97316', dark_mode_level: 28 },
    },
];

const RAMP: Record<number, number> = {
    50: 0.88,
    100: 0.75,
    200: 0.6,
    300: 0.42,
    400: 0.2,
    500: 0,
    600: -0.12,
    700: -0.26,
    800: -0.4,
    900: -0.55,
};

const SURFACES: Record<number, number> = { 950: 3.9, 900: 6.1, 850: 6.7, 800: 8.6, 700: 12.0 };

const LIGHT_SURFACES: Record<number, string> = {
    950: '203 213 225',
    900: '248 250 252',
    850: '255 255 255',
    800: '241 245 249',
    700: '226 232 240',
};

export const normalizeHex = (value: string, fallback: string): string => {
    const match = /^#?([0-9a-f]{6})$/i.exec((value || '').trim());

    return match ? `#${match[1].toUpperCase()}` : fallback.toUpperCase();
};

const rgb = (hex: string): [number, number, number] => {
    const value = parseInt(normalizeHex(hex, DEFAULT_THEME.primary_color).slice(1), 16);

    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const mix = (channel: number, amount: number) =>
    Math.round(Math.min(255, Math.max(0, amount >= 0 ? channel + (255 - channel) * amount : channel * (1 + amount))));

const hue = (hex: string): number => {
    const [r, g, b] = rgb(hex).map((channel) => channel / 255);
    const max = Math.max(r, g, b);
    const delta = max - Math.min(r, g, b);

    if (delta === 0) return 240;

    const sector = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;

    return (sector * 60 + 360) % 360;
};

const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
    const chroma = (1 - Math.abs((2 * l) / 100 - 1)) * (s / 100);
    const x = chroma * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l / 100 - chroma / 2;

    const [r, g, b] = [
        [chroma, x, 0],
        [x, chroma, 0],
        [0, chroma, x],
        [0, x, chroma],
        [x, 0, chroma],
        [chroma, 0, x],
    ][Math.floor(h / 60) % 6];

    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
};

export const themeVariables = (theme: PanelTheme, mode: ThemeMode = 'dark'): Record<string, string> => {
    const vars: Record<string, string> = {};

    for (const [name, hex] of Object.entries({ primary: theme.primary_color, accent: theme.accent_color })) {
        const [r, g, b] = rgb(hex);

        for (const [stop, amount] of Object.entries(RAMP)) {
            vars[`--color-${name}-${stop}`] = `${mix(r, amount)} ${mix(g, amount)} ${mix(b, amount)}`;
        }
    }

    const scale = 0.35 + (theme.dark_mode_level / 100) * 1.85;
    const tint = hue(theme.primary_color);

    for (const [stop, lightness] of Object.entries(SURFACES)) {
        vars[`--color-surface-${stop}`] =
            mode === 'light' ? LIGHT_SURFACES[Number(stop)] : hslToRgb(tint, 18, lightness * scale).join(' ');
    }

    return vars;
};

export const applyTheme = (theme: PanelTheme, mode: ThemeMode = 'dark', root = document.documentElement) => {
    for (const [property, value] of Object.entries(themeVariables(theme, mode))) {
        root.style.setProperty(property, value);
    }
};

const storedMode = (): string | null => {
    try {
        return window.localStorage.getItem(MODE_STORAGE_KEY);
    } catch {
        return null;
    }
};

export const readStoredMode = (): ThemeMode => {
    const mode = storedMode();

    if (mode === 'light' || mode === 'dark') return mode;

    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
};

export const readInjectedTheme = (): PanelTheme => {
    const injected: Partial<PanelTheme> = (window as { PterodactylTheme?: Partial<PanelTheme> }).PterodactylTheme ?? {};

    return {
        primary_color: normalizeHex(injected.primary_color ?? '', DEFAULT_THEME.primary_color),
        accent_color: normalizeHex(injected.accent_color ?? '', DEFAULT_THEME.accent_color),
        dark_mode_level: Math.max(0, Math.min(100, Number(injected.dark_mode_level ?? DEFAULT_THEME.dark_mode_level))),
        logo_url: injected.logo_url || '',
        logo_height: injected.logo_height || DEFAULT_THEME.logo_height,
        logo_max_width: injected.logo_max_width || DEFAULT_THEME.logo_max_width,
        terminal_prompt: injected.terminal_prompt || DEFAULT_THEME.terminal_prompt,
    };
};

export const cssColor = (variable: string, alpha = 1): string => {
    const channels = getComputedStyle(document.documentElement)
        .getPropertyValue(variable)
        .trim()
        .split(/[\s,]+/)
        .map(Number);

    const [r, g, b] = channels.length >= 3 && !channels.some(isNaN) ? channels : rgb(DEFAULT_THEME.primary_color);

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};
