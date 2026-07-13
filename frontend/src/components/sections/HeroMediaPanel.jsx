import { motion } from "framer-motion";
import { useMode } from "../../contexts/ModeContext";
import { CheckCircle2, TrendingUp, ShieldCheck, Zap } from "lucide-react";

/**
 * HeroMediaPanel — the animated visual anchor of the hero.
 *
 * Layers:
 *   1. Loop GIF (creator = filming; brand = analytics dashboard).
 *   2. onError fallback to a still Unsplash image so the panel is never empty.
 *   3. Floating "live" badges (Viewly Score, verified views, payout ticker).
 *   4. Themed gradient overlay so the visual sits inside the brand palette.
 */

const CREATOR_GIF =
    "https://images.unsplash.com/photo-1607270788732-55d2cdb8f52a?auto=format&fit=crop&w=1600&q=85";
const CREATOR_FALLBACK =
    "https://images.unsplash.com/photo-1607270788732-55d2cdb8f52a?auto=format&fit=crop&w=1400&q=80";

const BRAND_GIF =
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=85";
const BRAND_FALLBACK =
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80";

// Small themed animated GIF that sits as a corner "live" widget on top of the hero.
const CREATOR_INSERT_GIF =
    "https://media.giphy.com/media/l3q2K5jinAlChoCLS/giphy.gif";
const BRAND_INSERT_GIF =
    "https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif";

const FLOAT_A = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: 0.9 } };
const FLOAT_B = { initial: { opacity: 0, y: -12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: 1.1 } };
const FLOAT_C = { initial: { opacity: 0, x: -12 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.7, delay: 1.3 } };

function ScoreBadge({ score = 87, label = "Viewly Score" }) {
    return (
        <motion.div
            {...FLOAT_A}
            data-testid="hero-badge-score"
            className="absolute -left-4 top-8 md:-left-8 md:top-10 rounded-2xl glass-strong border border-app-strong px-4 py-3 shadow-lg z-10"
        >
            <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 shrink-0">
                    <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
                        <circle cx="18" cy="18" r="15" fill="none" stroke="var(--border-subtle)" strokeWidth="3" />
                        <motion.circle
                            cx="18" cy="18" r="15" fill="none"
                            stroke="var(--brand-accent)" strokeWidth="3" strokeLinecap="round"
                            strokeDasharray="94.25"
                            initial={{ strokeDashoffset: 94.25 }}
                            animate={{ strokeDashoffset: 94.25 * (1 - score / 100) }}
                            transition={{ duration: 1.6, delay: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        />
                    </svg>
                    <span className="absolute inset-0 grid place-items-center font-heading font-extrabold text-app text-sm tabular-nums">
                        {score}
                    </span>
                </div>
                <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-app-3">{label}</div>
                    <div className="font-heading text-app font-bold text-[13px] leading-tight">Verified Real Audience</div>
                </div>
            </div>
        </motion.div>
    );
}

function PayoutTicker() {
    return (
        <motion.div
            {...FLOAT_B}
            data-testid="hero-badge-payout"
            className="absolute -right-4 top-24 md:-right-6 md:top-28 rounded-2xl glass-strong border border-app-strong px-4 py-3 shadow-lg z-10"
        >
            <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-app text-on-accent">
                    <Zap className="h-3.5 w-3.5" />
                </span>
                <div>
                    <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-app-3">Payout · 48h</div>
                    <div className="font-heading text-app font-bold text-[13px] leading-tight tabular-nums">
                        <span className="text-accent-app">+₦187,240</span> · GTBank
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function VerifiedViewsBadge() {
    return (
        <motion.div
            {...FLOAT_C}
            data-testid="hero-badge-verified"
            className="absolute -right-3 -bottom-4 md:-right-5 md:-bottom-5 rounded-2xl glass-strong border border-app-strong px-4 py-3 shadow-lg z-10"
        >
            <div className="flex items-center gap-2.5">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary-app text-white">
                    <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <div>
                    <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-app-3">Verified views</div>
                    <div className="font-heading text-app font-bold text-[13px] leading-tight tabular-nums">
                        4,829,301
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function BrandVettingBadge() {
    return (
        <motion.div
            {...FLOAT_A}
            data-testid="hero-badge-vetting"
            className="absolute -left-4 top-8 md:-left-8 md:top-10 rounded-2xl glass-strong border border-app-strong px-4 py-3 shadow-lg z-10"
        >
            <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent-app text-on-accent">
                    <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                    <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-app-3">Bot audit · Passed</div>
                    <div className="font-heading text-app font-bold text-[13px] leading-tight">98.2% real reach</div>
                </div>
            </div>
        </motion.div>
    );
}

function CampaignCPMBadge() {
    return (
        <motion.div
            {...FLOAT_B}
            data-testid="hero-badge-cpm"
            className="absolute -right-4 top-24 md:-right-6 md:top-28 rounded-2xl glass-strong border border-app-strong px-4 py-3 shadow-lg z-10"
        >
            <div className="flex items-center gap-2.5">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary-app text-white">
                    <TrendingUp className="h-3.5 w-3.5" />
                </span>
                <div>
                    <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-app-3">Live campaign · CPM</div>
                    <div className="font-heading text-app font-bold text-[13px] leading-tight tabular-nums">
                        <span className="text-accent-app">₦684</span> / 1K views
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function ROIStripBadge() {
    return (
        <motion.div
            {...FLOAT_C}
            data-testid="hero-badge-roi"
            className="absolute -right-3 -bottom-4 md:-right-5 md:-bottom-5 rounded-2xl glass-strong border border-app-strong px-4 py-3 shadow-lg z-10"
        >
            <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-app-3">vs Meta CPM</div>
                <div className="font-heading text-app font-bold text-[15px] leading-tight tabular-nums">
                    50<span className="text-accent-app">×</span> cheaper
                </div>
            </div>
        </motion.div>
    );
}

export default function HeroMediaPanel() {
    const { isBrand } = useMode();
    const gif = isBrand ? BRAND_GIF : CREATOR_GIF;
    const fallback = isBrand ? BRAND_FALLBACK : CREATOR_FALLBACK;
    const alt = isBrand
        ? "Live campaign analytics dashboard in motion"
        : "Nigerian content creator filming for a Viewly campaign";

    return (
        <div
            data-testid={`hero-media-${isBrand ? "brand" : "creator"}`}
            className="relative w-full aspect-[4/5] md:aspect-[5/6]"
        >
            {/* Inner clipped visual layer */}
            <div className="absolute inset-0 rounded-[28px] overflow-hidden border border-app-strong shadow-2xl">
                {/* Primary hero visual with slow Ken-Burns motion */}
                <img
                    src={gif}
                    onError={(e) => {
                        if (e.currentTarget.src !== fallback) {
                            e.currentTarget.src = fallback;
                        }
                    }}
                    alt={alt}
                    loading="eager"
                    className="absolute inset-0 h-full w-full object-cover animate-heroken"
                />

                {/* Corner animated GIF insert — the "live camera feed" moment */}
                <div className="absolute top-3 right-3 h-24 w-24 md:h-28 md:w-28 rounded-2xl overflow-hidden border border-app-strong shadow-xl z-[1]">
                    <img
                        src={isBrand ? BRAND_INSERT_GIF : CREATOR_INSERT_GIF}
                        alt="Live activity"
                        loading="lazy"
                        onError={(e) => {
                            e.currentTarget.style.display = "none";
                        }}
                        className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 pointer-events-none" style={{
                        background: "linear-gradient(180deg, rgba(0,0,0,0.0) 40%, rgba(0,0,0,0.55) 100%)",
                    }} />
                    <div className="absolute bottom-1.5 left-2 right-2 flex items-center gap-1.5">
                        <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full rounded-full bg-accent-app animate-ping opacity-75" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent-app" />
                        </span>
                        <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-white">
                            {isBrand ? "Feed · live" : "Recording"}
                        </span>
                    </div>
                </div>

                {/* Themed vignette + gradient overlays */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: isBrand
                            ? "linear-gradient(180deg, rgba(250,246,238,0.15) 0%, rgba(6,64,43,0.55) 60%, rgba(3,20,12,0.85) 100%)"
                            : "linear-gradient(180deg, rgba(3,20,12,0.10) 0%, rgba(3,20,12,0.55) 55%, rgba(3,20,12,0.92) 100%)",
                    }}
                />
                <div
                    className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-40"
                    style={{
                        background:
                            "radial-gradient(circle at 20% 20%, var(--brand-accent) 0%, transparent 45%), radial-gradient(circle at 85% 90%, var(--brand-primary) 0%, transparent 55%)",
                    }}
                />
                <div className="absolute inset-0 pointer-events-none bg-noise opacity-30" />

                {/* Animated scan line — subtle "live console" feel */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="absolute -inset-x-4 h-24 opacity-40 animate-scanline" style={{
                        background: "linear-gradient(180deg, transparent 0%, var(--brand-accent) 50%, transparent 100%)",
                        filter: "blur(24px)",
                    }} />
                </div>

                {/* Corner meta strip */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                    <div className="inline-flex items-center gap-2 rounded-full glass-strong border border-app-strong px-2.5 py-1">
                        <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full rounded-full bg-accent-app animate-ping opacity-75" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent-app" />
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-white">
                            {isBrand ? "Live · Campaign console" : "Live · Creator studio"}
                        </span>
                    </div>
                </div>

                {/* Bottom caption */}
                <div className="absolute inset-x-4 bottom-4 md:inset-x-6 md:bottom-5 pointer-events-none">
                    <div className="max-w-[75%]">
                        <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/70">
                            {isBrand ? "Viewly Intelligence" : "Viewly Score"}
                        </div>
                        <div className="mt-1 font-heading font-extrabold text-white text-lg md:text-xl leading-tight text-balance">
                            {isBrand
                                ? "Vet any creator. Pay only for verified reach."
                                : "Prove your audience is real. Get paid in Naira."}
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating dashboard-grade badges — OUTSIDE the clipped area */}
            {isBrand ? (
                <>
                    <BrandVettingBadge />
                    <CampaignCPMBadge />
                    <ROIStripBadge />
                </>
            ) : (
                <>
                    <ScoreBadge />
                    <PayoutTicker />
                    <VerifiedViewsBadge />
                </>
            )}
        </div>
    );
}
