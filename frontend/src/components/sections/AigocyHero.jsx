import { motion } from "framer-motion";
import { useMode } from "../../contexts/ModeContext";
import CityTime from "../CityTime";
import ModeSwitch from "../ModeSwitch";
import HeroHeadline from "./HeroHeadline";
import HeroSidePanel from "./HeroSidePanel";
import HeroStats from "./HeroStats";
import HeroMediaPanel from "./HeroMediaPanel";

const CREATOR_STATS = [
    { id: "cpm", value: 1368, prefix: "₦", label: "Min. per 1K views" },
    { id: "followers", value: 0, label: "Follower minimum" },
    { id: "payout", value: 48, suffix: "hr", label: "Payout to bank" },
    { id: "cheaper", value: 10, suffix: "×", label: "Cheaper than Meta" },
];

const BRAND_STATS = [
    { id: "cpm", value: 684, prefix: "₦", label: "Per 1K verified views" },
    { id: "saving", value: 50, suffix: "×", label: "Vs. Meta CPM ceiling" },
    { id: "creators", value: 100, suffix: "+", label: "Creators per campaign" },
    { id: "launch", value: 48, suffix: "hr", label: "From brief to live" },
];

const COPY = {
    creator: {
        line1: "Get Paid.",
        line2: "Every View.",
        preWord: "In ",
        accentWord: "Naira.",
        subhead:
            "Nigeria's first pay-per-view creator platform. Post, get paid in Naira — directly to any Nigerian bank in 48 hours. No follower minimum.",
        primary: "Start Earning ₦",
        secondary: "Browse Campaigns",
        pillMain: "Now Live in Nigeria",
        pillSub: "· West Africa's First",
        sectionLabel: "CREATOR",
    },
    brand: {
        line1: "Performance-only",
        line2: "brand campaigns",
        preWord: "built ",
        accentWord: "for Africa.",
        subhead:
            "Pay per verified view. Activate hundreds of Nigerian creators with one brief. No agencies, no flat fees, no fake reach.",
        primary: "Launch a Campaign",
        secondary: "Browse Creators",
        pillMain: "Now accepting brand campaigns",
        pillSub: "· 100+ campaigns live",
        sectionLabel: "BRAND",
    },
};

const PILL_INITIAL = { opacity: 0, y: 20 };
const PILL_SHOWN = { opacity: 1, y: 0 };
const T_PILL = { duration: 0.7, ease: [0.16, 1, 0.3, 1] };
const T_STATS = { duration: 0.8, delay: 1.0, ease: [0.16, 1, 0.3, 1] };
const T_MEDIA = { duration: 0.9, delay: 0.5, ease: [0.16, 1, 0.3, 1] };

function AvailabilityPill({ main, sub }) {
    return (
        <div
            data-testid="hero-availability"
            className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full glass border border-app"
        >
            <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent-app animate-ping opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-app" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-app">
                {main}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-app-3">
                {sub}
            </span>
        </div>
    );
}

function HeroBackdrop() {
    return (
        <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-grid-app opacity-50" />
            <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[1100px] rounded-full blur-[160px] opacity-30"
                style={{ background: "var(--brand-primary)" }}
            />
            <div
                className="absolute -bottom-20 right-0 w-[600px] h-[600px] rounded-full blur-[140px] opacity-25"
                style={{ background: "var(--brand-accent)" }}
            />
            <div className="absolute inset-0 bg-noise opacity-[0.3]" />
        </div>
    );
}

export default function AigocyHero() {
    const { isBrand } = useMode();
    const copy = isBrand ? COPY.brand : COPY.creator;
    const stats = isBrand ? BRAND_STATS : CREATOR_STATS;

    return (
        <section
            id="home"
            data-testid="hero-section"
            data-mode-section={isBrand ? "brand" : "creator"}
            className="relative pt-32 md:pt-36 pb-20 md:pb-28 overflow-hidden"
        >
            <HeroBackdrop />

            <div className="mx-auto max-w-7xl px-6 md:px-10">
                {/* Top bar */}
                <motion.div
                    initial={PILL_INITIAL}
                    animate={PILL_SHOWN}
                    transition={T_PILL}
                    className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                    <AvailabilityPill main={copy.pillMain} sub={copy.pillSub} />
                    <div className="hidden md:flex items-center gap-4">
                        <CityTime />
                    </div>
                </motion.div>

                {/* Headline + hero media grid */}
                <div className="mt-10 md:mt-14 grid lg:grid-cols-12 gap-10 items-center">
                    {/* Left: Editorial headline + sub + CTAs */}
                    <div className="lg:col-span-7">
                        <HeroHeadline
                            testId="hero-headline"
                            line1={copy.line1}
                            line2={copy.line2}
                            preWord={copy.preWord}
                            accentWord={copy.accentWord}
                        />
                        <div className="mt-8 md:mt-10 max-w-xl">
                            <HeroSidePanel
                                subhead={copy.subhead}
                                primaryCta={copy.primary}
                                secondaryCta={copy.secondary}
                                mode={isBrand ? "brand" : "creator"}
                            />
                        </div>
                    </div>

                    {/* Right: Animated GIF media panel with floating badges */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={T_MEDIA}
                        className="lg:col-span-5 relative"
                    >
                        <HeroMediaPanel />
                    </motion.div>
                </div>

                {/* Mobile mode switch */}
                <div className="mt-8 md:hidden flex items-center justify-between">
                    <ModeSwitch size="sm" />
                    <CityTime />
                </div>

                {/* Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={T_STATS}
                >
                    <HeroStats stats={stats} sectionLabel={copy.sectionLabel} />
                </motion.div>
            </div>
        </section>
    );
}
