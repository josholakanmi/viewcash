import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "viewly-theme";
const ThemeContext = createContext(null);

function readTheme() {
    try {
        const t = localStorage.getItem(STORAGE_KEY);
        return t === "light" ? "light" : "dark";
    } catch { return "dark"; }
}

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState(readTheme);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try { localStorage.setItem(STORAGE_KEY, theme); } catch {}
    }, [theme]);

    const toggleTheme = useCallback(() => {
        setThemeState(t => (t === "dark" ? "light" : "dark"));
    }, []);

    const value = useMemo(
        () => ({ theme, toggleTheme, isDark: theme === "dark", isLight: theme === "light" }),
        [theme, toggleTheme]
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
    return ctx;
}
