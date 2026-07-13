import { motion } from "framer-motion";
import { useMode } from "../../contexts/ModeContext";
import { X, Check, ShieldCheck, TriangleAlert } from "lucide-react";

/**
 * VerifiedVsFakeReach — side-by-side comparison of what a raw platform view
 * looks like versus a Viewly-verified view. Reinforces the PRD messaging:
 *   Brand: "Never buy fake reach again."
 *   Creator: "Prove your audience is real."
 */

const RAW_ITEMS = [
    "Bots & click-farms counted as views",
    "Sub-1s scroll-past counted",
    "Same-device duplicate views",
    "No audience geography check",
    "No engagement quality signal",
];

const VERIFIED_ITEMS = [
    "Continuous bot & pattern filtering",
    "Minimum watch-time thresholds",
    "Device / IP de-duplication",
    "Naira-region audience match",
    "Engagement quality weighted",
];

function StatPill({ label, value, danger = false }) {
    return (
        <div className={`rounded-2xl px-3 py-2 border ${danger ? "border-red-500/40 bg-red-500/5" : "border-app-strong bg-app-2/30"}`}>
            <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-app-3">{label}</div>
            <div className={`font-heading font-bold text-lg tabular-nums leading-tight ${danger ? "text-red-400" : "text-accent-app"}`}>
                {value}
            </div>
        </div>
    );
}

export default function VerifiedVsFakeReach() {
    const { isBrand } = useMode();

    return (
        <section
            data-testid="verified-vs-fake"
            data-mode-section={isBrand ? "brand" : "creator"}
            className="relative py-24 md:py-32 border-t border-app"
        >
            <div className="mx-auto max-w-7xl px-6 md:px-10">
                <div className="flex items-baseline justify-between mb-10">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-accent-app">
                                (02)
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-app-3">
                                Verified vs Fake reach
                            </span>
                        </div>
                        <h2 className="mt-4 font-heading font-extrabold text-app text-4xl md:text-6xl leading-[0.95] tracking-tighter text-balance max-w-3xl">
                            {isBrand ? (
                                <>Never buy <span className="font-display text-accent-app italic">fake reach</span> again.</>
                            ) : (
                                <>Prove your <span className="font-display text-accent-app italic">audience</span> is real.</>
                            )}
                        </h2>
                        <p className="mt-5 text-app-2 text-base md:text-lg max-w-2xl leading-relaxed">
                            {isBrand
                                ? "Platform view counts are inflated by bots, scroll-pasts and duplicates. Our verification engine strips it back to reality — you're only billed for the humans who actually watched."
                                : "Bots and scroll-past views waste the story a real audience is telling. Viewly's engine surfaces the humans behind your numbers — that's what turns into fair, verified payouts."}
                        </p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Fake / platform-raw */}
                    <motion.div
                        initial={{ opacity: 0, x: -12 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className="relative rounded-3xl border border-red-500/30 bg-red-500/5 p-6 md:p-8 overflow-hidden"
                    >
                        <div
                            className="absolute -top-16 -right-16 h-64 w-64 rounded-full blur-3xl opacity-30"
                            style={{ background: "rgb(239, 68, 68)" }}
                        />
                        <div className="flex items-center justify-between mb-6 relative">
                            <div className="inline-flex items-center gap-2">
                                <TriangleAlert className="h-4 w-4 text-red-400" />
                                <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-red-300">
                                    Raw platform count
                                </span>
                            </div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3">
                                01 / 02
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 relative mb-6">
                            <StatPill label="Reported views" value="1,240,000" danger />
                            <StatPill label="Estimated real" value="≈ 41%" danger />
                        </div>
                        <div className="space-y-2.5 relative">
                            {RAW_ITEMS.map((t) => (
                                <div key={t} className="flex items-start gap-2 text-sm text-app-2">
                                    <X className="h-4 w-4 mt-0.5 shrink-0 text-red-400" />
                                    <span>{t}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Verified */}
                    <motion.div
                        initial={{ opacity: 0, x: 12 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                        className="relative rounded-3xl border border-app-strong bg-surface p-6 md:p-8 overflow-hidden"
                    >
                        <div
                            className="absolute -top-16 -right-16 h-64 w-64 rounded-full blur-3xl opacity-30"
                            style={{ background: "var(--brand-accent)" }}
                        />
                        <div className="flex items-center justify-between mb-6 relative">
                            <div className="inline-flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-accent-app" />
                                <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent-app">
                                    Viewly Verified
                                </span>
                            </div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3">
                                02 / 02
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 relative mb-6">
                            <StatPill label="Verified views" value="508,400" />
                            <StatPill label="Bot filter" value="98.2%" />
                        </div>
                        <div className="space-y-2.5 relative">
                            {VERIFIED_ITEMS.map((t) => (
                                <div key={t} className="flex items-start gap-2 text-sm text-app">
                                    <Check className="h-4 w-4 mt-0.5 shrink-0 text-accent-app" />
                                    <span>{t}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Bar strip */}
                <div className="mt-10 rounded-3xl border border-app p-6 md:p-8 bg-app-2/30">
                    <div className="flex items-center justify-between mb-4">
                        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3">
                            The gap · sample campaign
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent-app">
                            41% real → you pay only for 41%
                        </span>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <div className="flex justify-between text-xs text-app-2 mb-1">
                                <span>Raw platform count</span>
                                <span className="tabular-nums">1,240,000</span>
                            </div>
                            <div className="h-3 rounded-full bg-app-2/40 overflow-hidden">
                                <motion.div
                                    className="h-full rounded-full"
                                    style={{ background: "rgb(239, 68, 68)" }}
                                    initial={{ width: 0 }}
                                    whileInView={{ width: "100%" }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 1.2 }}
                                />
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-xs text-app-2 mb-1">
                                <span>Viewly verified</span>
                                <span className="tabular-nums">508,400</span>
                            </div>
                            <div className="h-3 rounded-full bg-app-2/40 overflow-hidden">
                                <motion.div
                                    className="h-full rounded-full bg-accent-app"
                                    initial={{ width: 0 }}
                                    whileInView={{ width: "41%" }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 1.4, delay: 0.2 }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
