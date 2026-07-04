import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, CheckCircle2, ArrowRight, Wallet, Video, Search, ShieldCheck, BarChart2, HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthModal } from "@/contexts/AuthContext";
import DocPageLayout, { DocSection, DocH3, DocCallout } from "@/components/DocPageLayout";

const SECTIONS = [
    { id: "getting-started",   label: "Getting Started" },
    { id: "how-campaigns-work",label: "How Campaigns Work" },
    { id: "content-guidelines",label: "Content Guidelines" },
    { id: "verification",      label: "View Verification" },
    { id: "payouts",           label: "Payouts" },
    { id: "maximise",          label: "Maximising Earnings" },
    { id: "faq",               label: "FAQ" },
];

const STEPS = [
    {
        icon: Search,
        step: "01",
        title: "Sign up & get verified",
        body: "Create your account in minutes. Submit your NIN or BVN for identity verification, connect your Nigerian bank account, and link at least one social media profile (TikTok, Instagram, YouTube, or X).",
    },
    {
        icon: BarChart2,
        step: "02",
        title: "Browse live campaigns",
        body: "Explore campaigns matched to your niche and audience. Each listing shows the brand brief, content requirements, CPM rate, and campaign duration upfront — no surprises.",
    },
    {
        icon: Video,
        step: "03",
        title: "Post your content",
        body: "Create original content following the brand brief. Post it publicly on your linked platform and submit the content link through your ViewPay dashboard within the campaign window.",
    },
    {
        icon: ShieldCheck,
        step: "04",
        title: "Views get verified",
        body: "Our system tracks your content for verified views — real human views, not bots. You can see a live view count and estimated earnings in your dashboard.",
    },
    {
        icon: Wallet,
        step: "05",
        title: "Get paid in Naira",
        body: "Once a campaign cycle closes, your earnings are calculated at the campaign CPM and paid directly to your registered Nigerian bank account within 48 hours.",
    },
];

const FAQS = [
    {
        q: "Do I need a minimum number of followers?",
        a: "No. ViewPay Africa has zero follower minimum. What matters is verified view count on your content, not your follower size. A creator with 500 followers can out-earn one with 50,000 if their content gets more genuine views.",
    },
    {
        q: "Which platforms are supported?",
        a: "TikTok, Instagram (Reels and Feed), Facebook (Reels and video posts), YouTube (Shorts and long-form), and X (formerly Twitter) videos are all supported. You can link all five accounts to your profile.",
    },
    {
        q: "What is CPM and how is my earning calculated?",
        a: "CPM means Cost Per Mille — the amount a brand pays per 1,000 verified views. If a campaign CPM is ₦1,500 and your video gets 10,000 verified views, you earn ₦15,000. The ViewPay platform fee is 15%, so you receive 85% of the gross CPM.",
    },
    {
        q: "How long does it take to receive payment?",
        a: "Payouts are processed within 48 hours of a campaign cycle closing. Funds arrive in your registered GTBank, Kuda, OPay, or any other Nigerian bank account.",
    },
    {
        q: "Can I join multiple campaigns at once?",
        a: "Yes — you can participate in as many campaigns as your account is eligible for simultaneously, as long as each piece of content meets the individual campaign brief.",
    },
    {
        q: "What happens if my content is removed from the platform?",
        a: "If your content is removed due to a platform violation (not related to the campaign), any verified views recorded up to the point of removal will still count toward your earnings.",
    },
];

function FaqItem({ q, a }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="border border-app rounded-2xl overflow-hidden">
            <button
                onClick={() => setOpen(o => !o)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-app font-semibold text-sm hover:bg-app-2/30 transition-colors"
            >
                <span className="flex items-center gap-3">
                    <HelpCircle className="h-4 w-4 text-accent-app flex-shrink-0" />
                    {q}
                </span>
                <ChevronDown className={`h-4 w-4 text-app-3 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                    >
                        <p className="px-5 pb-5 pt-1 text-sm text-app-2 leading-relaxed border-t border-app">
                            {a}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function CreatorGuidePage() {
    const { openAuth } = useAuthModal();

    return (
        <DocPageLayout
            category="Resources"
            title="Creator Guide"
            subtitle="Everything you need to know about earning Naira from your content on ViewPay Africa — from sign-up to your first payout."
            sections={SECTIONS}
        >
            {/* Getting started */}
            <DocSection id="getting-started" title="Getting Started">
                <p>
                    ViewPay Africa is Nigeria's first pay-per-view creator monetisation platform. Unlike sponsorship deals or AdSense, you earn based on <strong className="text-app">verified views</strong> — every real human who watches your content on a brand campaign earns you Naira, paid directly to your bank account.
                </p>
                <DocCallout accent>
                    <strong>Zero follower minimum.</strong> You don't need a large audience to start. What matters is the quality and reach of your content within each campaign window.
                </DocCallout>

                <div className="grid gap-4 mt-6">
                    {STEPS.map(({ icon: Icon, step, title, body }) => (
                        <div key={step} className="flex gap-4 p-5 rounded-2xl border border-app bg-surface/60">
                            <div className="h-10 w-10 rounded-xl bg-accent-app/10 border border-accent-app/20 flex items-center justify-center flex-shrink-0">
                                <Icon className="h-5 w-5 text-accent-app" />
                            </div>
                            <div>
                                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-app-3 mb-0.5">Step {step}</div>
                                <h3 className="font-heading text-base font-bold text-app mb-1">{title}</h3>
                                <p className="text-sm text-app-2 leading-relaxed">{body}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </DocSection>

            {/* How campaigns work */}
            <DocSection id="how-campaigns-work" title="How Campaigns Work">
                <p>
                    Brands create campaigns with a brief, a budget, and a CPM rate. Eligible creators browse and apply. Once approved, you post content and ViewPay tracks verified views in real time.
                </p>
                <DocH3>Campaign anatomy</DocH3>
                <ul className="space-y-2 mt-2">
                    {[
                        ["Brand brief", "The content direction — tone, key messages, dos and don'ts."],
                        ["CPM rate", "Naira earned per 1,000 verified views. Displayed upfront."],
                        ["Campaign window", "The posting deadline and tracking period (usually 7–14 days)."],
                        ["Niche targeting", "Brands target creators by content niche — fashion, fintech, comedy, etc."],
                        ["View cap", "Some campaigns have a maximum view cap per creator to spread budget fairly."],
                    ].map(([term, def]) => (
                        <li key={term} className="flex gap-3">
                            <CheckCircle2 className="h-4 w-4 text-accent-app flex-shrink-0 mt-0.5" />
                            <span><strong className="text-app">{term}:</strong> {def}</span>
                        </li>
                    ))}
                </ul>
                <DocH3>Creator share</DocH3>
                <p>
                    ViewPay charges brands a 15% platform fee on top of the CPM. Creators receive <strong className="text-app">85% of the gross CPM</strong>. If a brand pays ₦1,600 CPM, you receive ₦1,360 per 1,000 verified views.
                </p>
            </DocSection>

            {/* Content guidelines */}
            <DocSection id="content-guidelines" title="Content Guidelines">
                <DocCallout>
                    Each campaign has its own brief. These are the platform-wide baseline requirements all content must meet.
                </DocCallout>
                <DocH3>What's required</DocH3>
                <ul className="space-y-2 mt-2">
                    {[
                        "Content must be original and created specifically for or adapted to the campaign brief.",
                        "Videos must be posted publicly on the specified platform(s) during the campaign window.",
                        "The brand or product must be featured or mentioned in a natural, non-deceptive way.",
                        "Content must comply with the platform's own community guidelines (TikTok, Instagram, YouTube, X).",
                        "Nigerian creators only — you must have a Nigerian bank account and identity document.",
                    ].map((item, i) => (
                        <li key={i} className="flex gap-3 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-accent-app flex-shrink-0 mt-0.5" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
                <DocH3>What's not allowed</DocH3>
                <ul className="space-y-2 mt-2">
                    {[
                        "Buying views, using bots, or any artificial engagement — detected violations result in immediate account suspension.",
                        "Submitting content that was posted before the campaign start date.",
                        "Misleading or false claims about the brand or product.",
                        "Posting content that is discriminatory, harmful, or illegal under Nigerian law.",
                    ].map((item, i) => (
                        <li key={i} className="flex gap-3 text-sm text-red-400">
                            <span className="flex-shrink-0 mt-0.5">✕</span>
                            <span className="text-app-2">{item}</span>
                        </li>
                    ))}
                </ul>
            </DocSection>

            {/* View verification */}
            <DocSection id="verification" title="View Verification">
                <p>
                    ViewPay Africa uses a proprietary multi-signal verification engine to distinguish real views from bots and artificial traffic. Only verified views are counted toward your earnings.
                </p>
                <DocH3>What counts as a verified view</DocH3>
                <p>A view is verified when our system confirms all of the following:</p>
                <ul className="space-y-2 mt-3">
                    {[
                        "The viewer is a real human (not a bot, script, or automated tool).",
                        "The view meets the platform's minimum watch-time threshold (platform-specific).",
                        "The device and IP fingerprint do not show signs of view-farming activity.",
                        "The view occurs within the campaign tracking window.",
                    ].map((item, i) => (
                        <li key={i} className="flex gap-3 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-accent-app flex-shrink-0 mt-0.5" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
                <DocCallout>
                    Verified view counts may be lower than the raw view count shown on the social platform — this is expected. Only verified views earn Naira.
                </DocCallout>
                <p>
                    For full technical details, see our{" "}
                    <Link to="/resources/verification" className="text-accent-app hover:underline underline-offset-2">
                        Verification Methodology
                    </Link>{" "}
                    document.
                </p>
            </DocSection>

            {/* Payouts */}
            <DocSection id="payouts" title="Payouts">
                <DocH3>When you get paid</DocH3>
                <p>
                    Payouts are processed within <strong className="text-app">48 hours</strong> of a campaign cycle closing. Campaign cycles typically run 7–14 days from the posting deadline.
                </p>
                <DocH3>Supported banks</DocH3>
                <p>
                    ViewPay supports all Nigerian commercial and microfinance banks, including GTBank, Access Bank, First Bank, Zenith, UBA, Kuda, OPay, PalmPay, and Moniepoint. Ensure your registered account name matches your identity document to avoid payment delays.
                </p>
                <DocH3>Minimum payout</DocH3>
                <p>
                    There is no minimum payout threshold. Earnings as low as ₦100 are transferred in the next cycle.
                </p>
                <DocH3>Tax</DocH3>
                <p>
                    ViewPay Africa pays creators gross amounts. Creators are responsible for declaring income and paying any applicable taxes under Nigerian law. We recommend keeping records of all your campaign payouts.
                </p>
            </DocSection>

            {/* Maximise earnings */}
            <DocSection id="maximise" title="Maximising Earnings">
                <div className="grid sm:grid-cols-2 gap-4 mt-2">
                    {[
                        { title: "Connect all platforms", body: "Creators with all five platforms linked are matched to 3× more campaigns on average." },
                        { title: "Post within 24 hours", body: "Early posts in a campaign window accumulate views longer — maximising your verified view count." },
                        { title: "Niche consistency", body: "Campaigns target creators who consistently post in their niche. Stay on-theme to improve match rates." },
                        { title: "High-retention content", body: "Longer average watch time correlates with a higher ratio of verified-to-raw views on most platforms." },
                        { title: "Engage authentically", body: "Comments and shares drive organic reach, increasing your total view pool per piece of content." },
                        { title: "Monitor your dashboard", body: "Your dashboard shows real-time verified view estimates. Track performance and adjust your posting strategy." },
                    ].map(({ title, body }) => (
                        <div key={title} className="rounded-2xl border border-app bg-surface/60 p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="h-5 w-5 rounded-full bg-accent-app/20 flex items-center justify-center flex-shrink-0">
                                    <CheckCircle2 className="h-3 w-3 text-accent-app" />
                                </div>
                                <span className="font-semibold text-app text-sm">{title}</span>
                            </div>
                            <p className="text-xs text-app-2 leading-relaxed pl-7">{body}</p>
                        </div>
                    ))}
                </div>
            </DocSection>

            {/* FAQ */}
            <DocSection id="faq" title="Frequently Asked Questions">
                <div className="space-y-3">
                    {FAQS.map((item) => <FaqItem key={item.q} {...item} />)}
                </div>
            </DocSection>

            {/* CTA */}
            <div className="mt-4 rounded-3xl border border-app bg-app-2/30 p-8 text-center">
                <h3 className="font-heading text-2xl font-bold text-app mb-2">Ready to start earning?</h3>
                <p className="text-app-2 text-sm mb-6">Sign up in minutes. Zero followers required.</p>
                <button
                    onClick={() => openAuth("creator-entry")}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-accent-app text-on-accent font-bold text-sm hover:bg-accent-app-hover transition-all hover:scale-[1.02] active:scale-[0.97] accent-glow"
                >
                    Create your account <ArrowRight className="h-4 w-4" />
                </button>
            </div>
        </DocPageLayout>
    );
}
