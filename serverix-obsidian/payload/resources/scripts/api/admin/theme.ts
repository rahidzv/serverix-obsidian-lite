import axios, { AxiosResponse } from 'axios';
import { DEFAULT_THEME, PanelTheme } from '@/theme/palette';

export interface ThemeResponse {
    theme: PanelTheme;
    defaults: PanelTheme;
}

const client = axios.create({
    withCredentials: true,
    timeout: 20000,
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
        Accept: 'application/json',
        'Content-Type': 'application/json',
    },
});

client.interceptors.request.use((request) => {
    const token = document.querySelector<HTMLMetaElement>('meta[name="_token"]')?.content;

    if (token) request.headers.set('X-CSRF-TOKEN', token);

    return request;
});

const toThemeResponse = ({ data: body }: AxiosResponse<Partial<ThemeResponse>>): ThemeResponse => ({
    theme: { ...DEFAULT_THEME, ...body.theme },
    defaults: { ...DEFAULT_THEME, ...body.defaults },
});

export const updateTheme = (theme: PanelTheme) => client.post('/api/admin/theme', theme).then(toThemeResponse);

export const resetTheme = () => client.delete('/api/admin/theme').then(toThemeResponse);

export const uploadLogo = (logo: File) => {
    const form = new FormData();
    form.append('logo', logo);

    return client
        .post('/api/admin/theme/logo', form, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then(toThemeResponse);
};

export const themeErrorToHuman = (error: any): string => {
    const errors = error?.response?.data?.errors;
    const first = errors && Object.values(errors)[0];

    if (Array.isArray(first) && typeof first[0] === 'string') return first[0];

    return error?.response?.data?.message || error?.message || 'An unexpected error was encountered.';
};
