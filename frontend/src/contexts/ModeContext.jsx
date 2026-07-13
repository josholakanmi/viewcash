import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

const STORAGE_KEY = "viewly-mode";
const VALID_MODES = Object.freeze(["creator", "brand"]);
const ModeContext = createContext(null);

const isValid = (m) => VALID_MODES.includes(m);
const isDev = process.env.NODE_ENV !== "production";

// NOTE: This preference is intentionally stored in localStorage.
// Mode is a non-sensitive UI choice ("creator" | "brand"); it is NOT auth,
// NOT a token, and contains no PII. httpOnly cookies / IndexedDB+encryption
// would be wildly disproportionate for a single short string and would
// require a backend round-trip just to remember a colour theme.
function readStoredMode() {
    if (typeof window === "undefined") return "creator";
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        return isValid(stored) ? stored : "creator";
    } catch (error) {
        if (isDev) {
            // eslint-disable-next-line no-console
            console.warn("[ModeContext] could not read mode preference:", error);
        }
        return "creator";
    }
}

function persistMode(mode) {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, mode);
    } catch (error) {
        if (isDev) {
            // eslint-disable-next-line no-console
            console.warn("[ModeContext] could not persist mode preference:", error);
        }
    }
}

export function ModeProvider({ children }) {
    const [mode, setModeState] = useState(readStoredMode);

    // Apply mode to <html data-mode> + color-scheme + persist.
    // `document` is a global; `persistMode` is a module-level pure function —
    // both have stable references and do not belong in this deps array.
    useEffect(() => {
        const root = document.documentElement;
        root.dataset.mode = mode;
        root.style.colorScheme = mode === "brand" ? "light" : "dark";
        persistMode(mode);
    }, [mode]);

    // setModeState (React setter) is guaranteed stable by React and is not
    // a required dependency. isValid is a module-level pure function.
    const setMode = useCallback((next) => {
        setModeState(isValid(next) ? next : "creator");
    }, []);

    const toggle = useCallback(() => {
        setModeState((m) => (m === "brand" ? "creator" : "brand"));
    }, []);

    const value = useMemo(
        () => ({
            mode,
            setMode,
            toggle,
            isCreator: mode === "creator",
            isBrand: mode === "brand",
        }),
        [mode, setMode, toggle]
    );

    return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export function useMode() {
    const ctx = useContext(ModeContext);
    if (!ctx) throw new Error("useMode must be used within ModeProvider");
    return ctx;
}
