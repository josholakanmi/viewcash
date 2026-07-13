import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sun, Moon } from "lucide-react";
import ModeSwitch from "../ModeSwitch";
import CityTime from "../CityTime";
import { useTheme } from "../../contexts/ThemeContext";

const NAV = [
    { id: "home", label: "Home", to: "/" },
    { id: "about", label: "About", to: "/about" },
    { id: "pricing", label: "Pricing", to: "/pricing" },
    { id: "contact", label: "Contact", to: "/contact" },
];

const HEADER_INITIAL = { y: -40, opacity: 0 };
const HEADER_ANIMATE = { y: 0, opacity: 1 };
const HEADER_TRANSITION = { duration: 0.6, ease: [0.16, 1, 0.3, 1] };
const MOBILE_INITIAL = { opacity: 0, y: -10 };
const MOBILE_ANIMATE = { opacity: 1, y: 0 };
const MOBILE_EXIT = { opacity: 0, y: -10 };

export default function Header() {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const location = useLocation();
    const { isDark, toggleTheme } = useTheme();

    const handleScroll = useCallback(() => {
        setScrolled(window.scrollY > 24);
    }, []);

    useEffect(() => {
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    // Close mobile menu on route change
    useEffect(() => {
        setOpen(false);
    }, [location.pathname]);

    return (
        <motion.header
            initial={HEADER_INITIAL}
            animate={HEADER_ANIMATE}
            transition={HEADER_TRANSITION}
            data-testid="site-header"
            data-scrolled={scrolled}
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
                scrolled ? "py-3" : "py-5"
            }`}
        >
            <div className="mx-auto max-w-7xl px-4 md:px-6">
                <div
                    className={`flex items-center justify-between gap-3 rounded-full transition-all duration-500 ${
                        scrolled
                            ? "glass-strong px-4 md:px-6 py-3 border border-app"
                            : "px-2 md:px-4 py-3"
                    }`}
                >
                    {/* Logo */}
                    <Link
                        to="/"
                        data-testid="nav-logo"
                        className="flex items-center gap-2.5 group shrink-0"
                    >
                        <div className="relative h-9 w-9 rounded-2xl bg-accent-app grid place-items-center overflow-hidden">
                            <span className="font-heading text-on-accent text-lg font-extrabold">
                                ₦
                            </span>
                            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent" />
                        </div>
                        <div className="leading-none">
                            <div className="font-heading text-app text-base font-extrabold tracking-tight">
                                Viewly
                            </div>
                            <div className="font-mono text-[9px] text-accent-app tracking-[0.25em] uppercase">
                                Africa
                            </div>
                        </div>
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden lg:flex items-center gap-0.5">
                        {NAV.map((n) => (
                            <NavLink
                                key={n.id}
                                to={n.to}
                                data-testid={`nav-${n.id}`}
                                className={({ isActive }) =>
                                    `px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                                        isActive
                                            ? "text-app bg-app-2/40"
                                            : "text-app-2 hover:text-app hover:bg-app-2/30"
                                    }`
                                }
                            >
                                {n.label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* CTAs */}
                    <div className="flex items-center gap-2">
                        <div className="hidden md:block">
                            <ModeSwitch size="sm" />
                        </div>
                        <button
                            onClick={toggleTheme}
                            data-testid="header-theme-toggle"
                            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                            className="inline-flex items-center gap-1.5 px-3 md:px-4 py-2.5 text-xs md:text-sm font-semibold rounded-full border border-app bg-app-2/30 text-app hover:bg-app-2/40 transition-all hover:scale-[1.03] active:scale-[0.97]"
                        >
                            {isDark
                                ? <Sun className="h-4 w-4 text-accent-app" />
                                : <Moon className="h-4 w-4 text-accent-app" />}
                            <span className="hidden md:inline">{isDark ? "Light" : "Dark"}</span>
                        </button>
                        <button
                            data-testid="mobile-menu-toggle"
                            onClick={() => setOpen((o) => !o)}
                            aria-label="Toggle menu"
                            className="lg:hidden h-10 w-10 grid place-items-center rounded-full border border-app text-app"
                        >
                            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </div>
                </div>

                <AnimatePresence>
                    {open && (
                        <motion.div
                            initial={MOBILE_INITIAL}
                            animate={MOBILE_ANIMATE}
                            exit={MOBILE_EXIT}
                            className="lg:hidden mt-3 rounded-3xl p-3 border border-app-strong"
                            style={{
                                background: "var(--surface-card)",
                                boxShadow: "0 24px 48px -12px rgba(0,0,0,0.45)",
                                backdropFilter: "blur(32px)",
                                WebkitBackdropFilter: "blur(32px)",
                            }}
                            data-testid="mobile-menu"
                        >
                            {NAV.map((n) => (
                                <NavLink
                                    key={n.id}
                                    to={n.to}
                                    onClick={() => setOpen(false)}
                                    className="block px-4 py-3 text-base text-app hover:bg-app-2/40 rounded-2xl"
                                >
                                    {n.label}
                                </NavLink>
                            ))}
                            <div className="px-2 pt-3 mt-2 border-t border-app flex items-center justify-between gap-2">
                                <ModeSwitch size="sm" />
                                <button
                                    onClick={toggleTheme}
                                    aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-app bg-app-2/30 text-app text-xs font-semibold hover:bg-app-2/40 transition-all"
                                >
                                    {isDark ? <Sun className="h-3.5 w-3.5 text-accent-app" /> : <Moon className="h-3.5 w-3.5 text-accent-app" />}
                                    {isDark ? "Light" : "Dark"}
                                </button>
                            </div>
                            <div className="px-4 pt-3 flex items-center justify-between">
                                <CityTime />
                                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-app-3">
                                    Lagos · NG
                                </span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.header>
    );
}
