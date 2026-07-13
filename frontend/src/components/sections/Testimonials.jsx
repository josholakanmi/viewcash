import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { TESTIMONIAL_VARIANTS, T_EASE } from "../../lib/motion";

const TESTIMONIALS = [
    {
        id: "adaeze",
        initials: "AO",
        name: "Adaeze O.",
        role: "Content creator · Lagos · 12K followers",
        text: "I made ₦187,000 from a single video in two weeks. I've never earned that much from brand deals in a month before. Viewly Africa changed the game for me.",
        amount: "₦187,000",
        amountLabel: "single video / 2 weeks",
        color: "from-rose-500/30",
    },
    {
        id: "kunle",
        initials: "KA",
        name: "Kunle A.",
        role: "CMO · Nigerian Fintech Brand",
        text: "As a fintech brand, we needed authentic Nigerian voice. Viewly Africa gave us 200+ unique creator videos in one campaign — better than any agency campaign we've run.",
        amount: "200+",
        amountLabel: "creator videos · one campaign",
        color: "from-cyan-500/30",
    },
    {
        id: "tunde",
        initials: "TM",
        name: "Tunde M.",
        role: "NYSC Corps Member · Abuja",
        text: "I'm a corper with no phone contract yet. I uploaded one TikTok for a campaign and got ₦54,000 in my GTB account two days later. This is real.",
        amount: "₦54,000",
        amountLabel: "first payout · 48 hrs",
        color: "from-brand-lime/30",
    },
];

const QUOTE_TRANSITION = { duration: 0.6, ease: T_EASE };
const STAR_KEYS = ["s1", "s2", "s3", "s4", "s5"];

export default function Testimonials() {
    const [active, setActive] = useState(0);

    const next = useCallback(
        () => setActive((a) => (a + 1) % TESTIMONIALS.length),
        []
    );
    const prev = useCallback(
        () =>
            setActive(
                (a) => (a - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
            ),
        []
    );

    useEffect(() => {
        const t = setInterval(next, 6500);
        return () => clearInterval(t);
    }, [next]);

    const t = TESTIMONIALS[active];

    return (
        <section
            data-testid="testimonials-section"
            className="relative py-24 md:py-32 overflow-hidden"
        >
            <div className="absolute inset-0 -z-10">
                <div className="absolute bottom-0 right-1/4 w-[700px] h-[700px] rounded-full blur-[160px] opacity-25"
                    style={{ background: "var(--brand-primary)" }} />
            </div>

            <div className="mx-auto max-w-6xl px-6 md:px-10">
                <div className="text-center max-w-2xl mx-auto mb-14">
                    <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-app">
                        From the field
                    </span>
                    <h2 className="mt-4 font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-app text-balance">
                        Real Nigerians.{" "}
                        <em className="not-italic font-display text-accent-app text-glow-accent">
                            Real Naira.
                        </em>
                    </h2>
                </div>

                <div className="relative">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={t.id}
                            initial={TESTIMONIAL_VARIANTS.initial}
                            animate={TESTIMONIAL_VARIANTS.animate}
                            exit={TESTIMONIAL_VARIANTS.exit}
                            transition={QUOTE_TRANSITION}
                            data-testid={`testimonial-active-${active}`}
                            className="relative rounded-[2rem] glass-strong border border-app p-8 md:p-14 overflow-hidden"
                        >
                            <div
                                className={`absolute -top-20 -right-20 w-80 h-80 rounded-full bg-gradient-to-br ${t.color} to-transparent blur-3xl`}
                            />
                            <Quote className="absolute top-8 left-8 h-14 w-14 opacity-15 text-accent-app" />

                            <div className="relative grid md:grid-cols-3 gap-10 items-center">
                                <div className="md:col-span-2">
                                    <div className="flex gap-1 mb-5">
                                        {STAR_KEYS.map((sk) => (
                                            <Star
                                                key={sk}
                                                className="h-4 w-4 text-accent-app"
                                                fill="currentColor"
                                            />
                                        ))}
                                    </div>
                                    <p className="font-heading text-2xl md:text-3xl lg:text-4xl font-bold text-app leading-tight tracking-tight text-balance">
                                        “{t.text}”
                                    </p>
                                    <div className="mt-7 flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-full grid place-items-center font-heading font-extrabold text-on-accent"
                                            style={{ background: "linear-gradient(135deg, var(--brand-accent), var(--brand-primary))" }}
                                        >
                                            {t.initials}
                                        </div>
                                        <div>
                                            <div className="font-heading font-bold text-app">
                                                {t.name}
                                            </div>
                                            <div className="text-sm text-app-3">
                                                {t.role}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="md:col-span-1 md:border-l md:border-app md:pl-10">
                                    <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-app-3 mb-2">
                                        Result
                                    </div>
                                    <div className="font-heading text-5xl md:text-6xl font-extrabold text-accent-app tracking-tighter">
                                        {t.amount}
                                    </div>
                                    <div className="mt-2 text-sm text-app-2">
                                        {t.amountLabel}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Controls */}
                    <div className="mt-6 flex items-center justify-center gap-4">
                        <button
                            data-testid="testimonial-prev"
                            onClick={prev}
                            className="h-10 w-10 rounded-full border border-app-strong grid place-items-center text-app hover:bg-app-2 transition-colors"
                            aria-label="Previous testimonial"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <div className="flex gap-2">
                            {TESTIMONIALS.map((item, i) => (
                                <button
                                    key={item.id}
                                    data-testid={`testimonial-dot-${i}`}
                                    onClick={() => setActive(i)}
                                    aria-label={`Show testimonial ${i + 1}`}
                                    className={`h-1.5 rounded-full transition-all ${
                                        active === i
                                            ? "w-10 bg-accent-app"
                                            : "w-1.5 bg-app-2 hover:bg-app-3"
                                    }`}
                                />
                            ))}
                        </div>
                        <button
                            data-testid="testimonial-next"
                            onClick={next}
                            className="h-10 w-10 rounded-full border border-app-strong grid place-items-center text-app hover:bg-app-2 transition-colors"
                            aria-label="Next testimonial"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
