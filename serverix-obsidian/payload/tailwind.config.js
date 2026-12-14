const colors = require('tailwindcss/colors');

const withAlpha = (variable) => `rgb(var(${variable}) / <alpha-value>)`;
const ramp = (name, stops) =>
    stops.reduce((carry, stop) => ({ ...carry, [stop]: withAlpha(`--color-${name}-${stop}`) }), {});

const primary = ramp('primary', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]);
const accent = ramp('accent', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]);
const surface = ramp('surface', [700, 800, 850, 900, 950]);

const gray = {
    50: '#F7F7FB',
    100: '#ECECF4',
    200: '#D2D2E1',
    300: '#A8A8C0',
    400: '#7E7E9B',
    500: '#5A5A76',
    600: '#3A3A52',
    700: '#22222F',
    800: '#16161F',
    900: '#0D0E15',
};

module.exports = {
    darkMode: 'class',
    content: ['./resources/scripts/**/*.{js,ts,tsx}'],
    safelist: ['bg-obsidian-900'],
    theme: {
        extend: {
            fontFamily: {
                header: ['"IBM Plex Sans"', '"Roboto"', 'system-ui', 'sans-serif'],
            },
            colors: {
                black: '#08080C',
                primary,
                accent,
                blue: colors.violet,
                gray,
                neutral: gray,
                cyan: colors.cyan,
                obsidian: surface,
                surface: surface,
            },
            fontSize: {
                '2xs': '0.625rem',
            },
            transitionDuration: {
                250: '250ms',
            },
            borderColor: (theme) => ({
                default: theme('colors.neutral.400', 'currentColor'),
            }),
        },
    },
    plugins: [require('@tailwindcss/forms')({ strategy: 'class' })],
};
