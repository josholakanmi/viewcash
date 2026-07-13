import { createContext, useContext, useState, useCallback, useMemo } from "react";

const AuthContext = createContext(null);

const USER_KEY = "viewly-user";

function readUser() {
    try {
        const s = localStorage.getItem(USER_KEY);
        return s ? JSON.parse(s) : null;
    } catch { return null; }
}

function persistUser(u) {
    try {
        if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
        else localStorage.removeItem(USER_KEY);
    } catch {}
}

export function AuthProvider({ children }) {
    const [isOpen, setIsOpen]       = useState(false);
    const [initialView, setInitialView] = useState("welcome");
    const [user, setUserState]      = useState(readUser);

    const openAuth  = useCallback((view = "welcome") => { setInitialView(view); setIsOpen(true); }, []);
    const closeAuth = useCallback(() => setIsOpen(false), []);

    const loginCreator = useCallback((data) => {
        const u = { type: "creator", status: "pending", ...data };
        setUserState(u); persistUser(u);
    }, []);

    const loginBrand = useCallback((data) => {
        const u = { type: "brand", status: "pending", ...data };
        setUserState(u); persistUser(u);
    }, []);

    const logout = useCallback(() => {
        setUserState(null); persistUser(null);
    }, []);

    const value = useMemo(
        () => ({ isOpen, initialView, openAuth, closeAuth, user, loginCreator, loginBrand, logout }),
        [isOpen, initialView, openAuth, closeAuth, user, loginCreator, loginBrand, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthModal() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuthModal must be used within AuthProvider");
    return ctx;
}
