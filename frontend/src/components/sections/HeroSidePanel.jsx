import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, Play } from "lucide-react";
import { useAuthModal } from "@/contexts/AuthContext";

const SIDE_INITIAL = { opacity: 0, y: 20 };
const SIDE_SHOWN = { opacity: 1, y: 0 };
const T_SUB = { duration: 0.7, delay: 0.55 };
const T_CTAS = { duration: 0.7, delay: 0.75 };
const FADE_IN_INITIAL = { opacity: 0 };
const FADE_IN_SHOWN = { opacity: 1 };

/**
 * The right-hand column of the hero: short pitch + two CTAs.
 */
export default function HeroSidePanel({ subhead, primaryCta, secondaryCta, mode = "creator" }) {
    const { openAuth } = useAuthModal();
    const entryView = mode === "brand" ? "brand-entry" : "creator-entry";

    return (
        <>
            <motion.p
                initial={SIDE_INITIAL}
                animate={SIDE_SHOWN}
                transition={T_SUB}
                className="text-app-2 text-base leading-relaxed text-balance"
            >
                {subhead}
            </motion.p>
            <motion.div
                initial={FADE_IN_INITIAL}
                animate={FADE_IN_SHOWN}
                transition={T_CTAS}
                className="mt-6 flex flex-col sm:flex-row lg:flex-col gap-2"
            >
                <button
                    onClick={() => openAuth(entryView)}
                    data-testid="hero-cta-primary"
                    className="group inline-flex items-center justify-between gap-2 px-5 py-3.5 rounded-full bg-accent-app text-on-accent font-bold text-sm hover:bg-accent-app-hover transition-all hover:scale-[1.02] active:scale-[0.97] accent-glow"
                >
                    {primaryCta}
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                </button>
                <Link
                    to="/about"
                    data-testid="hero-cta-secondary"
                    className="group inline-flex items-center justify-between gap-2 px-5 py-3.5 rounded-full border border-app-strong text-app font-semibold text-sm hover:bg-app-2/40 transition-all"
                >
                    <span className="inline-flex items-center gap-2">
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {secondaryCta}
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                </Link>
            </motion.div>
        </>
    );
}
