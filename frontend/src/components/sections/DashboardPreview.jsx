import { motion } from "framer-motion";
import { useMode } from "../../contexts/ModeContext";
import { Link } from "react-router-dom";
import { ArrowUpRight, Activity, Wallet, TrendingUp, Users, PlayCircle, Search } from "lucide-react";

/**
 * DashboardPreview — a dashboard-grade UI preview per PRD §9 ("dashboard-grade UI").
 * Shows a stylised, animated snapshot of what the logged-in Creator (or Brand)
 * dashboard feels like, driving demo credibility from the marketing page.
 */

const CREATOR_KPIS = [
    { id: "views", icon: Activity, label: "Verified views · 30d", value: "1.28M", delta: "+18.4%" },
    { id: "earnings", icon: Wallet, label: "Earnings · Naira", value: "₦187,240", delta: "+₦42.1k" },
    { id: "score", icon: TrendingUp, label: "Viewly Score", value: "87", delta: "+3 pts" },
];

const BRAND_KPIS = [
    { id: "creators", icon: Users, label: "Active creators", value: "142", delta: "+22 this wk" },
    { id: "cpm", icon: Wallet, label: "Effective CPM", value: "₦684", delta: "-11.2%" },
    { id: "verified", icon: Activity, label: "Verified reach", value: "4.82M", delta: "+312k" },
];

function Sparkline({ heights = [30, 55, 42, 68, 50, 74, 82, 66, 88, 72, 90, 95] }) {
    const w = 220;
    const h = 60;
    const max = Math.max(...heights);
    const step = w / (heights.length - 1);
    const points = heights.map((v, i) => `${i * step},${h - (v / max) * (h - 4) - 2}`).join(" ");
    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-14">
            <defs>
                <linearGradient id="sparkGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0" />
                </linearGradient>
            </defs>
            <motion.polyline
                points={points}
                fill="none"
                stroke="var(--brand-accent)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
            />
            <polyline
                points={`0,${h} ${points} ${w},${h}`}
                fill="url(#sparkGrad)"
                stroke="none"
            />
        </svg>
    );
}

function BarChart({ data }) {
    const max = Math.max(...data.map((d) => d.v));
    return (
        <div className="space-y-3">
            {data.map((d) => (
                <div key={d.label}>
                    <div className="flex justify-between text-xs text-app-2 mb-1">
                        <span>{d.label}</span>
                        <span className="tabular-nums font-mono text-app">{d.display}</span>
                    </div>
                    <div className="h-2 rounded-full bg-app-2/40 overflow-hidden">
                        <motion.div
                            className="h-full rounded-full"
                            style={{ background: d.highlight ? "var(--brand-accent)" : "var(--brand-primary)" }}
                            initial={{ width: 0 }}
                            whileInView={{ width: `${(d.v / max) * 100}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

function CampaignRow({ name, status, views, cpm, statusColor }) {
    return (
        <div className="grid grid-cols-12 items-center gap-2 py-3 border-t border-app text-sm">
            <div className="col-span-5 flex items-center gap-2 min-w-0">
                <span className={`h-2 w-2 rounded-full ${statusColor}`} />
                <span className="font-medium text-app truncate">{name}</span>
            </div>
            <div className="col-span-3 font-mono text-[10px] uppercase tracking-[0.22em] text-app-3">
                {status}
            </div>
            <div className="col-span-2 tabular-nums text-app-2 text-right">{views}</div>
            <div className="col-span-2 tabular-nums text-app text-right font-semibold">{cpm}</div>
        </div>
    );
}

export default function DashboardPreview() {
    const { isBrand } = useMode();
    const kpis = isBrand ? BRAND_KPIS : CREATOR_KPIS;

    const bars = isBrand
        ? [
              { label: "TikTok", v: 4.8, display: "4.8M views", highlight: true },
              { label: "Instagram", v: 3.1, display: "3.1M views" },
              { label: "YouTube Shorts", v: 2.4, display: "2.4M views" },
              { label: "X (Twitter)", v: 0.8, display: "0.8M views" },
          ]
        : [
              { label: "TikTok", v: 620, display: "620k views", highlight: true },
              { label: "Instagram", v: 410, display: "410k views" },
              { label: "YouTube", v: 190, display: "190k views" },
              { label: "X", v: 60, display: "60k views" },
          ];

    return (
        <section
            data-testid="dashboard-preview"
            data-mode-section={isBrand ? "brand" : "creator"}
            className="relative py-24 md:py-32 border-t border-app overflow-hidden"
        >
            <div
                className="absolute inset-0 -z-10 opacity-30 pointer-events-none"
                style={{
                    background:
                        "radial-gradient(ellipse at 90% 10%, var(--shimmer-1) 0%, transparent 50%)",
                }}
            />

            <div className="mx-auto max-w-7xl px-6 md:px-10">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-accent-app">
                                (03)
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-app-3">
                                Dashboard-grade UI
                            </span>
                        </div>
                        <h2 className="mt-4 font-heading font-extrabold text-app text-4xl md:text-6xl leading-[0.95] tracking-tighter text-balance max-w-3xl">
                            {isBrand ? (
                                <>Every campaign, in <span className="font-display text-accent-app italic">real time.</span></>
                            ) : (
                                <>Every ₦ you earn, <span className="font-display text-accent-app italic">tracked live.</span></>
                            )}
                        </h2>
                        <p className="mt-5 text-app-2 text-base md:text-lg max-w-2xl leading-relaxed">
                            {isBrand
                                ? "One console for discovery, campaign build, live view-tracking and billing. Filter by score, niche and region — activate 100+ creators in one brief."
                                : "See views verify in near real-time. Watch your Naira balance grow. Know exactly which platform is paying the most before you hit publish next time."}
                        </p>
                    </div>
                    <Link
                        to={isBrand ? "/brand-dashboard" : "/creator-dashboard"}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-accent-app text-on-accent font-bold text-sm hover:bg-accent-app-hover transition self-start"
                    >
                        Open the demo <ArrowUpRight className="h-4 w-4" />
                    </Link>
                </div>

                {/* Dashboard mock */}
                <div className="relative rounded-[28px] border border-app-strong glass-strong overflow-hidden shadow-2xl">
                    {/* Chrome */}
                    <div className="flex items-center justify-between px-5 py-3 border-b border-app bg-app-2/40">
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
                            <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
                            <span className="ml-4 font-mono text-[10px] uppercase tracking-[0.22em] text-app-3">
                                app.viewlyafrica.com / {isBrand ? "brand" : "creator"}
                            </span>
                        </div>
                        <div className="hidden md:flex items-center gap-2 rounded-full border border-app px-3 py-1 text-app-3">
                            <Search className="h-3 w-3" />
                            <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
                                {isBrand ? "Search creators · niche · score" : "Search campaigns · niche"}
                            </span>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="grid lg:grid-cols-12 gap-0">
                        {/* Sidebar */}
                        <aside className="hidden lg:block lg:col-span-2 border-r border-app p-4 space-y-1">
                            {(isBrand
                                ? ["Overview", "Discover", "Campaigns", "Analytics", "Billing"]
                                : ["Overview", "Campaigns", "Payouts", "Score", "Support"]
                            ).map((label, i) => (
                                <div
                                    key={label}
                                    className={`text-sm px-3 py-2 rounded-lg ${
                                        i === 0
                                            ? "bg-accent-app/15 text-accent-app font-semibold"
                                            : "text-app-2 hover:text-app"
                                    }`}
                                >
                                    {label}
                                </div>
                            ))}
                        </aside>

                        {/* Main */}
                        <main className="lg:col-span-10 p-5 md:p-7 space-y-6">
                            {/* KPIs */}
                            <div className="grid sm:grid-cols-3 gap-3">
                                {kpis.map((k) => (
                                    <div key={k.id} className="rounded-2xl border border-app bg-surface p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="inline-flex items-center gap-1.5 text-app-3 font-mono text-[10px] uppercase tracking-[0.22em]">
                                                <k.icon className="h-3.5 w-3.5" />
                                                {k.label}
                                            </span>
                                        </div>
                                        <div className="font-heading font-extrabold text-app text-3xl tabular-nums leading-none">
                                            {k.value}
                                        </div>
                                        <div className="mt-1 text-xs text-accent-app tabular-nums font-semibold">
                                            {k.delta}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="grid lg:grid-cols-5 gap-4">
                                {/* Sparkline card */}
                                <div className="lg:col-span-3 rounded-2xl border border-app bg-surface p-5">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3">
                                            {isBrand ? "Verified reach · last 12 weeks" : "Earnings · last 12 weeks"}
                                        </span>
                                        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent-app">
                                            +18.4%
                                        </span>
                                    </div>
                                    <Sparkline />
                                </div>

                                {/* Bars */}
                                <div className="lg:col-span-2 rounded-2xl border border-app bg-surface p-5">
                                    <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3 mb-4">
                                        By platform
                                    </div>
                                    <BarChart data={bars} />
                                </div>
                            </div>

                            {/* Campaigns table */}
                            <div className="rounded-2xl border border-app bg-surface p-5">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3">
                                        {isBrand ? "Live campaigns" : "Active campaigns"}
                                    </span>
                                    <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3">
                                        03 rows
                                    </span>
                                </div>
                                <div className="grid grid-cols-12 gap-2 py-2 font-mono text-[9px] uppercase tracking-[0.22em] text-app-3">
                                    <div className="col-span-5">Campaign</div>
                                    <div className="col-span-3">Status</div>
                                    <div className="col-span-2 text-right">Views</div>
                                    <div className="col-span-2 text-right">{isBrand ? "eCPM" : "Earnings"}</div>
                                </div>
                                <CampaignRow
                                    name={isBrand ? "Chowdeck · Ramadan drive" : "Chowdeck · Ramadan drive"}
                                    status="Live · 3d left"
                                    views="428k"
                                    cpm={isBrand ? "₦684" : "₦52,220"}
                                    statusColor="bg-accent-app"
                                />
                                <CampaignRow
                                    name={isBrand ? "PalmPay · Back-to-school" : "PalmPay · Back-to-school"}
                                    status="Live · 5d left"
                                    views="192k"
                                    cpm={isBrand ? "₦720" : "₦21,880"}
                                    statusColor="bg-accent-app"
                                />
                                <CampaignRow
                                    name={isBrand ? "GTBank · Fintech feature" : "GTBank · Fintech feature"}
                                    status="Awaiting review"
                                    views="—"
                                    cpm="—"
                                    statusColor="bg-yellow-400"
                                />
                            </div>

                            {/* Recent verified clip */}
                            <div className="rounded-2xl border border-app bg-surface p-5 flex items-center gap-4">
                                <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-primary-app/10 grid place-items-center shrink-0">
                                    <PlayCircle className="h-6 w-6 text-accent-app" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="font-heading font-bold text-app truncate">
                                        {isBrand ? "New clip verified · Ada · Lagos" : "Your last clip just crossed 100k"}
                                    </div>
                                    <div className="text-xs text-app-2 mt-0.5 truncate">
                                        {isBrand
                                            ? "TikTok · 128k verified views · +₦87.6k eCPM"
                                            : "TikTok · 108k verified views · +₦12,320 earned"}
                                    </div>
                                </div>
                                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-app-strong px-3 py-1 text-xs text-app font-mono uppercase tracking-[0.22em]">
                                    verified · 48h
                                </span>
                            </div>
                        </main>
                    </div>
                </div>
            </div>
        </section>
    );
}
