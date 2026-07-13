import { motion } from "framer-motion";
import { useMode } from "../../contexts/ModeContext";
import { useAuthModal } from "@/contexts/AuthContext";
import { ArrowUpRight, Share2, Sparkles, Users, ShieldCheck, Activity } from "lucide-react";

/**
 * ViewlyScoreShowcase — hero-adjacent product-defining section per PRD v2.0.
 * The Viewly Score is the "growth engine" — a free, shareable, verifiable
 * badge that every creator wants and every brand trusts.
 *
 * Mode-aware:
 *   - Creator: focuses on "your shareable badge" + "improve your score" CTA.
 *   - Brand:   focuses on "vet any creator" + "search by score band" CTA.
 */

const CREATOR_METRICS = [
    { icon: Users, label: "Audience authenticity", value: 92 },
    { icon: Activity, label: "Engagement quality", value: 88 },
    { icon: ShieldCheck, label: "Growth consistency", value: 84 },
];

const BRAND_METRICS = [
    { icon: ShieldCheck, label: "Bot / fake filter", value: 96 },
    { icon: Users, label: "Audience match to brief", value: 91 },
    { icon: Activity, label: "Delivery reliability", value: 89 },
];

function ScoreRing({ score = 87 }) {
    const dash = 264;
    const offset = dash * (1 - score / 100);
    return (
        <div className="relative h-56 w-56 md:h-64 md:w-64">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border-subtle)" strokeWidth="6" />
                <motion.circle
                    cx="50" cy="50" r="42"
                    fill="none"
                    stroke="var(--brand-accent)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={dash}
                    initial={{ strokeDashoffset: dash }}
                    whileInView={{ strokeDashoffset: offset }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
                />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                    <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3">
                        Viewly Score
                    </div>
                    <div className="font-heading font-extrabold text-app text-6xl md:text-7xl tabular-nums leading-none mt-1">
                        {score}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-app-strong px-2 py-0.5">
                        <Sparkles className="h-3 w-3 text-accent-app" />
                        <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-app">
                            Tier · Verified
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetricRow({ icon: Icon, label, value }) {
    return (
        <div className="py-3 border-t border-app first:border-t-0">
            <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-accent-app" />
                    <span className="text-sm text-app">{label}</span>
                </div>
                <span className="font-mono text-xs tabular-nums text-app font-semibold">
                    {value}<span className="text-app-3">/100</span>
                </span>
            </div>
            <div className="h-1.5 rounded-full bg-app-2/40 overflow-hidden">
                <motion.div
                    className="h-full rounded-full bg-accent-app"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${value}%` }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                />
            </div>
        </div>
    );
}

export default function ViewlyScoreShowcase() {
    const { isBrand } = useMode();
    const { openAuth } = useAuthModal();
    const metrics = isBrand ? BRAND_METRICS : CREATOR_METRICS;

    return (
        <section
            data-testid="viewly-score-showcase"
            data-mode-section={isBrand ? "brand" : "creator"}
            className="relative py-24 md:py-32 border-t border-app overflow-hidden"
        >
            <div
                className="absolute inset-0 -z-10 opacity-40 pointer-events-none"
                style={{
                    background:
                        "radial-gradient(ellipse at 20% 30%, var(--shimmer-1) 0%, transparent 50%), radial-gradient(ellipse at 80% 70%, var(--shimmer-2) 0%, transparent 55%)",
                }}
            />

            <div className="mx-auto max-w-7xl px-6 md:px-10">
                {/* Section index + label */}
                <div className="flex items-baseline justify-between mb-10">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-accent-app">
                                (01)
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-app-3">
                                The Growth Engine
                            </span>
                        </div>
                        <h2 className="mt-4 font-heading font-extrabold text-app text-4xl md:text-6xl leading-[0.95] tracking-tighter text-balance max-w-3xl">
                            {isBrand ? (
                                <>Vet any creator with one <span className="font-display text-accent-app italic">number.</span></>
                            ) : (
                                <>What&apos;s your <span className="font-display text-accent-app italic">Viewly Score?</span></>
                            )}
                        </h2>
                        <p className="mt-5 text-app-2 text-base md:text-lg max-w-2xl leading-relaxed">
                            {isBrand
                                ? "Every creator on Viewly gets a 0–100 authenticity score computed from audience quality, engagement patterns and delivery history. Search, shortlist and negotiate — with confidence."
                                : "Get scored for free. Share the badge anywhere you promote your work. Brands find you because the score does the pitching."}
                        </p>
                    </div>
                </div>

                {/* Grid */}
                <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    {/* Left: score ring card */}
                    <div className="lg:col-span-5">
                        <div className="rounded-3xl glass-strong border border-app-strong p-8 md:p-10 flex flex-col items-center">
                            <ScoreRing score={87} />
                            <div className="mt-6 w-full flex items-center justify-between gap-2">
                                <div>
                                    <div className="font-heading font-bold text-app">Ada · Lagos, NG</div>
                                    <div className="text-xs text-app-3">Beauty · Lifestyle · Nano-tier</div>
                                </div>
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-1.5 rounded-full border border-app-strong px-3 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-app hover:bg-app-2/40 transition"
                                >
                                    <Share2 className="h-3 w-3" />
                                    Share
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right: metric breakdown + CTA */}
                    <div className="lg:col-span-7">
                        <div className="rounded-3xl glass border border-app p-6 md:p-8">
                            <div className="flex items-center justify-between mb-4">
                                <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3">
                                    Score composition
                                </div>
                                <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3">
                                    03 / 03
                                </div>
                            </div>
                            {metrics.map((m) => (
                                <MetricRow key={m.label} {...m} />
                            ))}

                            <div className="mt-6 grid sm:grid-cols-3 gap-3">
                                {[
                                    { k: "Fraud detected", v: isBrand ? "0.6%" : "—" },
                                    { k: "Median CPM", v: "₦684" },
                                    { k: "48h payout rate", v: "97%" },
                                ].map((c) => (
                                    <div key={c.k} className="rounded-2xl border border-app p-3">
                                        <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-app-3">{c.k}</div>
                                        <div className="mt-1 font-heading font-bold text-app tabular-nums">{c.v}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-7 flex flex-col sm:flex-row gap-2">
                                <button
                                    type="button"
                                    onClick={() => openAuth(isBrand ? "brand-entry" : "creator-entry")}
                                    className="inline-flex items-center justify-between gap-2 px-5 py-3.5 rounded-full bg-accent-app text-on-accent font-bold text-sm hover:bg-accent-app-hover transition-all hover:scale-[1.02] active:scale-[0.97] accent-glow flex-1"
                                >
                                    {isBrand ? "Search verified creators" : "Get your free Viewly Score"}
                                    <ArrowUpRight className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-app-strong text-app font-semibold text-sm hover:bg-app-2/40 transition"
                                >
                                    How the score is built
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
