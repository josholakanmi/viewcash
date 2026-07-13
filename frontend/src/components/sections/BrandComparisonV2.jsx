import { motion } from "framer-motion";
import { TrendingDown, AlertTriangle, CheckCircle2 } from "lucide-react";

const ROWS = [
    { id: "meta", name: "Meta Ads", sub: "Facebook · Instagram", cost: "₦23,000+", widthPct: 92, warn: true },
    { id: "google", name: "Google Display", sub: "Banner · Video impressions", cost: "₦19,000+", widthPct: 76, warn: true },
    { id: "influencer", name: "Influencer Flat Fee", sub: "No view guarantee", cost: "₦35,000+", widthPct: 100, warn: true },
    { id: "viewly", name: "Viewly Africa", sub: "Verified views · UGC", cost: "₦684 – ₦6,840", widthPct: 14, warn: false },
];

const BULLETS = [
    { id: "pay", title: "Pay per verified view", body: "Budget depletes only when real humans watch. No wasted spend on dead impressions." },
    { id: "ugc", title: "Authentic Nigerian UGC", body: "Real Lagos. Real Pidgin. Real Nigerians. UGC converts ~4× better than polished ads." },
    { id: "scale", title: "Scale without an agency", body: "One brief activates hundreds of creators. No back-and-forth, no negotiations." },
    { id: "live", title: "Real-time analytics", body: "Verified views, creator performance, content reach, effective CPM — all live." },
];

export default function BrandComparisonV2() {
    return (
        <section
            data-testid="brand-comparison"
            className="relative py-24 md:py-32 overflow-hidden"
        >
            <div className="mx-auto max-w-7xl px-6 md:px-10">
                <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
                    <div className="lg:col-span-5">
                        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-app">
                            The Math
                        </span>
                        <h2 className="mt-3 font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-app text-balance">
                            Stop paying for{" "}
                            <em className="not-italic font-display text-accent-app">fake reach.</em>
                        </h2>
                        <p className="mt-5 text-app-2 leading-relaxed max-w-md">
                            Meta and Google charge ₦23,000–₦41,000 per 1,000 impressions —
                            most scrolled past in 0.4 seconds. Viewly delivers verified,
                            engaged views from creators who actually use your product.
                        </p>

                        <div className="mt-8 space-y-3">
                            {BULLETS.map((b) => (
                                <div key={b.id} className="flex items-start gap-3">
                                    <div className="mt-1 h-5 w-5 rounded-full bg-accent-app grid place-items-center shrink-0">
                                        <CheckCircle2 className="h-3 w-3 text-on-accent" />
                                    </div>
                                    <div>
                                        <h4 className="font-heading font-bold text-app text-base">
                                            {b.title}
                                        </h4>
                                        <p className="text-sm text-app-2 leading-relaxed">
                                            {b.body}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7 }}
                            className="glass-strong rounded-[2rem] border border-app p-7 md:p-10 accent-glow"
                            data-testid="cpm-bar-chart"
                        >
                            <div className="flex items-baseline justify-between mb-8">
                                <div>
                                    <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-app-3">
                                        Cost per 1,000 real views
                                    </div>
                                    <div className="mt-1 font-heading text-xl font-bold text-app">
                                        Nigeria market — 2026
                                    </div>
                                </div>
                                <div className="hidden sm:block text-right">
                                    <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-app-3">
                                        Savings
                                    </div>
                                    <div className="font-heading text-3xl font-extrabold text-accent-app tabular-nums">
                                        Up to 50×
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-5">
                                {ROWS.map((r, i) => (
                                    <div key={r.id} data-testid={`compare-row-${r.id}`}>
                                        <div className="flex items-baseline justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                {r.warn ? (
                                                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500/80" />
                                                ) : (
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-accent-app" />
                                                )}
                                                <div>
                                                    <div className={`font-heading text-base font-bold ${r.warn ? "text-app-2" : "text-app"}`}>
                                                        {r.name}
                                                    </div>
                                                    <div className="text-[11px] text-app-3">{r.sub}</div>
                                                </div>
                                            </div>
                                            <div className={`font-mono text-sm font-bold ${r.warn ? "text-app-2" : "text-accent-app"}`}>
                                                {r.cost}
                                            </div>
                                        </div>
                                        <div className="h-3 w-full rounded-full bg-app-2 overflow-hidden border border-app">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                whileInView={{ width: `${r.widthPct}%` }}
                                                viewport={{ once: true }}
                                                transition={{ duration: 1.2, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
                                                className="h-full rounded-full"
                                                style={{
                                                    background: r.warn
                                                        ? "linear-gradient(90deg, color-mix(in srgb, var(--text-secondary) 30%, transparent), color-mix(in srgb, var(--text-secondary) 50%, transparent))"
                                                        : "linear-gradient(90deg, var(--brand-primary), var(--brand-accent))",
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-7 pt-6 border-t border-app text-center text-xs text-app-3">
                                Up to <span className="text-accent-app font-semibold">50× cheaper</span> than Meta · Verified · Performance-only
                            </div>
                            <div className="mt-4 flex items-center justify-center">
                                <TrendingDown className="h-4 w-4 text-accent-app" />
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
}
