import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

const FAQS = [
    {
        id: "followers",
        q: "Do I need a minimum number of followers?",
        a: "Zero. Viewly Africa pays based on how many people actually watch your video — not how many already follow you. Someone with 500 followers whose video gets 200,000 views earns more than someone with 50,000 followers whose video gets 1,000 views.",
    },
    {
        id: "verification",
        q: "How are views verified?",
        a: "We pull view data directly from TikTok, Instagram, YouTube, and X APIs. Our bot detection layer removes suspicious traffic — bot farms, VPNs, and click farms are not counted. You see your verified and raw view counts separately on your dashboard.",
    },
    {
        id: "banks",
        q: "Which Nigerian banks accept Viewly Africa payouts?",
        a: "All of them — GTB, Access, Zenith, First Bank, UBA, Stanbic, Kuda, OPay, PalmPay, and more. Payouts run through Paystack's direct bank transfer system. If your bank has a Nigerian account number, it works.",
    },
    {
        id: "fx",
        q: "What if the Naira rate changes?",
        a: "Brand CPM rates are set in USD. Your Naira payout is calculated at the FX rate on the day you request your payout. Earnings are partly FX-protected — if the Naira weakens, your Naira payout may actually be higher.",
    },
    {
        id: "diaspora",
        q: "Can I submit videos from outside Nigeria?",
        a: "Yes. Nigerian diaspora creators in the UK, US, Canada, and elsewhere are welcome. You'll need a Nigerian bank account, or a Nigerian-linked fintech like Grey.co, Geegpay, or Chipper Cash. Some campaigns specifically target diaspora creators.",
    },
    {
        id: "brand-speed",
        q: "How fast do brands get launched?",
        a: "From form submission to live campaign: under 48 hours. We review the brief, sign the escrow agreement, fund the campaign, and push it live. Creators usually start submitting within the first 6 hours of going live.",
    },
];

const PANEL_HIDDEN = { height: 0, opacity: 0 };
const PANEL_SHOWN = { height: "auto", opacity: 1 };
const PANEL_TRANSITION = { duration: 0.35 };

export default function FAQ() {
    const [openIdx, setOpenIdx] = useState(0);

    return (
        <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-app">
                FAQ
            </span>
            <h2 className="mt-4 font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-app text-balance">
                Questions we get{" "}
                <em className="not-italic font-display text-accent-app text-glow-accent">
                    every day.
                </em>
            </h2>

            <div className="mt-10 space-y-2">
                {FAQS.map((f, i) => {
                    const isOpen = openIdx === i;
                    return (
                        <div
                            key={f.id}
                            data-testid={`faq-${i}`}
                            className={`rounded-2xl border transition-all ${
                                isOpen
                                    ? "bg-surface border-app-strong"
                                    : "bg-app-2 border-app hover:border-app-strong"
                            }`}
                        >
                            <button
                                data-testid={`faq-toggle-${i}`}
                                onClick={() => setOpenIdx(isOpen ? -1 : i)}
                                className="w-full flex items-start justify-between gap-4 px-5 py-5 text-left"
                                aria-expanded={isOpen}
                            >
                                <span
                                    className={`font-heading text-base md:text-lg font-bold ${
                                        isOpen ? "text-accent-app" : "text-app"
                                    }`}
                                >
                                    {f.q}
                                </span>
                                <span
                                    className={`shrink-0 h-7 w-7 rounded-full grid place-items-center transition-all ${
                                        isOpen
                                            ? "bg-accent-app text-on-accent rotate-45"
                                            : "bg-app-2 text-app border border-app"
                                    }`}
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                </span>
                            </button>
                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.div
                                        initial={PANEL_HIDDEN}
                                        animate={PANEL_SHOWN}
                                        exit={PANEL_HIDDEN}
                                        transition={PANEL_TRANSITION}
                                        className="overflow-hidden"
                                    >
                                        <div className="px-5 pb-5 text-app-2 leading-relaxed">
                                            {f.a}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
