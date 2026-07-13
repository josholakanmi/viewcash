import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Search, Video, Wallet, CheckCircle2 } from "lucide-react";

const PANEL_HIDDEN = { height: 0, opacity: 0 };
const PANEL_SHOWN = { height: "auto", opacity: 1 };
const PANEL_TRANSITION = { duration: 0.35 };

const STEPS = [
    {
        id: "01",
        icon: Search,
        title: "Browse live campaigns",
        days: "DAY 1",
        body: "Sign up free and explore brand campaigns in your niche — fashion, fintech, food, Nollywood, music. Each campaign shows CPM upfront.",
    },
    {
        id: "02",
        icon: Video,
        title: "Post your video",
        days: "DAY 2-3",
        body: "Create content. Post publicly on TikTok / Instagram / YouTube / X. Submit the link via Viewly. No follower minimum, no gatekeeping.",
    },
    {
        id: "03",
        icon: Wallet,
        title: "Get paid in Naira",
        days: "WITHIN 48 HRS",
        body: "Views verified with bot filter. ₦ earnings calculated at campaign CPM. Paid directly to any Nigerian bank — GTB, Kuda, OPay, all banks.",
    },
];

const PROOF = [
    "Zero follower minimum",
    "Direct bank transfer in ₦",
    "Verified, fair, transparent",
    "TikTok · IG · YouTube · X",
];

export default function CreatorProcess() {
    const [activeStep, setActiveStep] = useState(0);

    return (
        <section data-testid="creator-process" className="relative py-24 md:py-32 bg-app-2">
            <div className="mx-auto max-w-7xl px-6 md:px-10">
                <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-12">
                    <div>
                        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-app">
                            For Creators
                        </span>
                        <h2 className="mt-3 font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-app text-balance">
                            From signup to{" "}
                            <em className="not-italic font-display text-accent-app">
                                first payout
                            </em>{" "}
                            in 7 days.
                        </h2>
                    </div>
                    <span className="font-mono text-xs uppercase tracking-[0.25em] text-app-3 md:text-right">
                        [ 3-step model · 85% to creators ]
                    </span>
                </div>

                <div className="grid lg:grid-cols-12 gap-6">
                    {/* Steps list */}
                    <div className="lg:col-span-7 space-y-3">
                        {STEPS.map((s, i) => {
                            const Icon = s.icon;
                            const isActive = activeStep === i;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => setActiveStep(i)}
                                    data-testid={`creator-step-${s.id}`}
                                    className={`group w-full text-left rounded-3xl border p-6 md:p-7 transition-all ${
                                        isActive
                                            ? "bg-surface border-app-strong accent-glow"
                                            : "bg-surface/60 border-app hover:border-app-strong"
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div
                                                className={`h-12 w-12 rounded-2xl grid place-items-center shrink-0 transition-colors ${
                                                    isActive
                                                        ? "bg-accent-app text-on-accent"
                                                        : "bg-app-2 text-accent-app"
                                                }`}
                                            >
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-app-3 mb-0.5">
                                                    Step {s.id} · {s.days}
                                                </div>
                                                <h3 className="font-heading text-xl md:text-2xl font-bold text-app tracking-tight">
                                                    {s.title}
                                                </h3>
                                            </div>
                                        </div>
                                        <span className="font-mono text-xs text-app-3 tabular-nums shrink-0">
                                            {String(i + 1).padStart(2, "0")} / 03
                                        </span>
                                    </div>
                                    <AnimatePresence initial={false}>
                                        {isActive && (
                                            <motion.div
                                                initial={PANEL_HIDDEN}
                                                animate={PANEL_SHOWN}
                                                exit={PANEL_HIDDEN}
                                                transition={PANEL_TRANSITION}
                                                className="overflow-hidden"
                                            >
                                                <p className="pt-4 text-app-2 leading-relaxed">
                                                    {s.body}
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </button>
                            );
                        })}
                    </div>

                    {/* Side panel — proof list */}
                    <div className="lg:col-span-5">
                        <div className="rounded-3xl border border-app-strong bg-gradient-to-br p-7 md:p-8 h-full"
                            style={{
                                background:
                                    "linear-gradient(135deg, color-mix(in srgb, var(--brand-primary) 12%, transparent), transparent)",
                            }}
                        >
                            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent-app">
                                What you get
                            </span>
                            <h3 className="mt-3 font-heading text-2xl md:text-3xl font-bold text-app tracking-tight">
                                Built for Nigerian creators — by Nigerians.
                            </h3>
                            <ul className="mt-7 space-y-4">
                                {PROOF.map((p, i) => (
                                    <li
                                        key={p}
                                        className="flex items-center justify-between gap-3 py-3 border-b border-app last:border-0"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="h-6 w-6 rounded-full bg-accent-app grid place-items-center shrink-0">
                                                <CheckCircle2 className="h-3.5 w-3.5 text-on-accent" />
                                            </div>
                                            <span className="text-app font-medium">{p}</span>
                                        </div>
                                        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-app-3">
                                            {String(i + 1).padStart(2, "0")}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-7 pt-7 border-t border-app">
                                <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-app-3 mb-1">
                                    Cumulative paid out
                                </div>
                                <div className="font-heading text-5xl md:text-6xl font-extrabold text-accent-app tracking-tighter tabular-nums">
                                    ₦47.2M+
                                </div>
                                <div className="mt-1 text-xs text-app-2">
                                    Across all creators since launch
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
