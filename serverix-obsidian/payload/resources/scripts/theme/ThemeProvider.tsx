import React, { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';
import {
    applyTheme,
    DEFAULT_THEME,
    MODE_STORAGE_KEY,
    PanelTheme,
    readInjectedTheme,
    readStoredMode,
    ThemeMode,
} from '@/theme/palette';

interface ThemeState {
    theme: PanelTheme;
    setTheme: (theme: PanelTheme) => void;
    mode: ThemeMode;
    setMode: (mode: ThemeMode) => void;
    toggleMode: () => void;
}

const ThemeContext = createContext<ThemeState>({
    theme: DEFAULT_THEME,
    setTheme: () => undefined,
    mode: 'dark',
    setMode: () => undefined,
    toggleMode: () => undefined,
});

export const useTheme = () => useContext(ThemeContext);

const persistMode = (mode: ThemeMode) => {
    try {
        window.localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
        return;
    }
};

export default function ThemeProvider({ children }: { children?: React.ReactNode }) {
    const [theme, setTheme] = useState(readInjectedTheme);
    const [mode, setMode] = useState(readStoredMode);

    useLayoutEffect(() => applyTheme(theme, mode), [theme, mode]);

    useLayoutEffect(() => {
        const root = document.documentElement;

        root.dataset.theme = mode;
        root.classList.toggle('dark', mode === 'dark');
        root.classList.toggle('light', mode === 'light');
        persistMode(mode);
    }, [mode]);

    const toggleMode = useCallback(() => setMode((current) => (current === 'dark' ? 'light' : 'dark')), []);

    const state = useMemo(() => ({ theme, setTheme, mode, setMode, toggleMode }), [theme, mode, toggleMode]);

    return <ThemeContext.Provider value={state}>{children}</ThemeContext.Provider>;
}
