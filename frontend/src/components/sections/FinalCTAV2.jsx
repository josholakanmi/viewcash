import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useMode } from "../../contexts/ModeContext";
import { useAuthModal } from "@/contexts/AuthContext";

const CTA_INITIAL = { opacity: 0, y: 30 };
const CTA_SHOWN = { opacity: 1, y: 0 };
const CTA_VIEWPORT = { once: true };
const CTA_TRANSITION = { duration: 0.7 };

export default function FinalCTAV2() {
    const { isBrand } = useMode();
    const { openAuth } = useAuthModal();

    const eyebrow = isBrand
        ? "Now accepting brand campaigns"
        : "Now accepting Nigerian creators";
    const headline = isBrand
        ? "Your next campaign could reach"
        : "Your next video could earn you";
    const accent = isBrand ? "200,000 Nigerians." : "₦205,000.";
    const body = isBrand
        ? "The brands who win on ViewPay don't have the biggest budgets — they have the clearest briefs. Start your campaign today."
        : "The creators who win on ViewPay aren't the biggest — they're the most consistent. Start today.";
    const primary = isBrand ? "Launch a Campaign" : "Start Earning for Free";
    const secondary = isBrand ? "Talk to Sales" : "I'm a Brand";

    return (
        <section
            data-testid="final-cta-section"
            className="relative py-24 md:py-32 overflow-hidden"
        >
            <div className="mx-auto max-w-7xl px-6 md:px-10">
                <motion.div
                    initial={CTA_INITIAL}
                    whileInView={CTA_SHOWN}
                    viewport={CTA_VIEWPORT}
                    transition={CTA_TRANSITION}
                    className="relative rounded-[2.5rem] overflow-hidden border border-app"
                    style={{
                        background:
                            "linear-gradient(135deg, color-mix(in srgb, var(--brand-primary) 30%, transparent), var(--bg-main) 60%)",
                    }}
                >
                    <div className="absolute inset-0 bg-grid-app opacity-30" />
                    <div
                        className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full blur-[120px] opacity-40"
                        style={{ background: "var(--brand-accent)" }}
                    />
                    <div
                        className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full blur-[120px] opacity-50"
                        style={{ background: "var(--brand-primary)" }}
                    />

                    <div className="relative px-7 py-16 md:px-20 md:py-24 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-app mb-6">
                            <span className="h-1.5 w-1.5 rounded-full bg-accent-app animate-pulse" />
                            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent-app">
                                {eyebrow}
                            </span>
                        </div>
                        <h2 className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter text-app text-balance">
                            {headline}{" "}
                            <em className="not-italic font-display text-accent-app text-glow-accent">
                                {accent}
                            </em>
                        </h2>
                        <p className="mt-6 max-w-2xl mx-auto text-app-2 text-base md:text-lg leading-relaxed">
                            {body}
                        </p>
                        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
                            <button
                                onClick={() => openAuth(isBrand ? "brand-entry" : "creator-entry")}
                                data-testid="final-cta-primary"
                                className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-accent-app text-on-accent font-bold text-base hover:bg-accent-app-hover transition-all hover:scale-[1.03] accent-glow"
                            >
                                {primary}
                                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:rotate-45" />
                            </button>
                            <Link
                                to="/contact"
                                data-testid="final-cta-secondary"
                                className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-app-strong text-app font-semibold text-base hover:bg-app-2 transition-all"
                            >
                                {secondary}
                            </Link>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
