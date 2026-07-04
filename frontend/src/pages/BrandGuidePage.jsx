import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, CheckCircle2, ArrowRight, Target, Users, BarChart2, Zap, FileText, HelpCircle, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthModal } from "@/contexts/AuthContext";
import DocPageLayout, { DocSection, DocH3, DocCallout } from "@/components/DocPageLayout";

const SECTIONS = [
    { id: "why-viewpay",      label: "Why ViewPay" },
    { id: "how-it-works",     label: "How It Works" },
    { id: "campaign-brief",   label: "Campaign Brief" },
    { id: "targeting",        label: "Targeting Options" },
    { id: "verification",     label: "View Verification" },
    { id: "pricing",          label: "Pricing & Billing" },
    { id: "reporting",        label: "Reporting" },
    { id: "faq",              label: "FAQ" },
];

const HOW_STEPS = [
    { icon: FileText, step: "01", title: "Submit your brief", body: "Fill in the campaign form: brand description, key message, content do's and don'ts, target niche, and budget. Our team reviews and approves within 24 hours." },
    { icon: Users, step: "02", title: "Creators apply", body: "Eligible creators in your selected niche(s) see your campaign and apply. You can review profiles and approve or reject applicants, or let ViewPay auto-approve." },
    { icon: Zap, step: "03", title: "Content goes live", body: "Approved creators post campaign content on TikTok, Instagram, YouTube, or X within the campaign window. ViewPay tracks views in real time." },
    { icon: ShieldCheck, step: "04", title: "Views are verified", body: "Our bot-detection and view-authenticity engine filters out fake traffic. You only pay for verified, human views." },
    { icon: BarChart2, step: "05", title: "Campaign report delivered", body: "At the end of the campaign you receive a full report: verified views, CPM actuals, creator breakdown, and platform split." },
];

const FAQS = [
    {
        q: "What is CPM and how does billing work?",
        a: "CPM (Cost Per Mille) is the amount you pay per 1,000 verified views. You set your budget and CPM rate when creating a campaign. You are only billed for verified views — unused budget is returned.",
    },
    {
        q: "How many creators will participate in my campaign?",
        a: "It depends on your niche selection and budget. Most mid-size campaigns (₦500K–₦2M) activate between 30 and 150 creators. ViewPay surfaces campaigns to all eligible creators in the selected niche.",
    },
    {
        q: "Can I reject creators who apply?",
        a: "Yes. In managed campaigns you can review each applicant's profile, audience demographics, and past content before approving. You can also block specific creators.",
    },
    {
        q: "What content formats are supported?",
        a: "TikTok videos, Instagram Reels and Feed posts, Facebook Reels and video posts, YouTube Shorts and long-form videos, and X video posts. You can restrict to one or more platforms per campaign.",
    },
    {
        q: "What happens if a creator posts content that breaks guidelines?",
        a: "Brands can flag non-compliant content within 48 hours of posting. ViewPay reviews the flag and, if upheld, removes the content from the campaign and does not charge for associated views.",
    },
    {
        q: "Is there a minimum campaign budget?",
        a: "The minimum campaign budget is ₦150,000. There is no maximum. Enterprise campaigns with ₦5M+ budgets receive a dedicated account manager.",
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
                        <p className="px-5 pb-5 pt-1 text-sm text-app-2 leading-relaxed border-t border-app">{a}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function BrandGuidePage() {
    const { openAuth } = useAuthModal();

    return (
        <DocPageLayout
            category="Resources"
            title="Brand Guide"
            subtitle="Launch performance campaigns across hundreds of Nigerian creators. Pay only for verified views — no agency fees, no flat retainers."
            sections={SECTIONS}
        >
            {/* Why ViewPay */}
            <DocSection id="why-viewpay" title="Why ViewPay Africa">
                <p>
                    Traditional influencer marketing charges flat fees regardless of results. ViewPay flips the model: you pay a CPM rate and only for <strong className="text-app">real, verified views</strong> on campaign content — not impressions, not reach estimates, not vanity metrics.
                </p>
                <div className="grid sm:grid-cols-3 gap-4 mt-6">
                    {[
                        { icon: Target, title: "Performance only", body: "Pay per verified view. No results — no charge. Budget that was not reached is returned." },
                        { icon: Users, title: "100+ creators", body: "Activate dozens to hundreds of creators simultaneously with a single brief." },
                        { icon: Zap, title: "48 hr launch", body: "From approved brief to live campaign content in as little as 48 hours." },
                    ].map(({ icon: Icon, title, body }) => (
                        <div key={title} className="rounded-2xl border border-app bg-surface/60 p-5 text-center">
                            <div className="h-10 w-10 rounded-xl bg-accent-app/10 border border-accent-app/20 flex items-center justify-center mx-auto mb-3">
                                <Icon className="h-5 w-5 text-accent-app" />
                            </div>
                            <h4 className="font-heading text-base font-bold text-app mb-1">{title}</h4>
                            <p className="text-xs text-app-2 leading-relaxed">{body}</p>
                        </div>
                    ))}
                </div>
            </DocSection>

            {/* How it works */}
            <DocSection id="how-it-works" title="How It Works">
                <div className="grid gap-4">
                    {HOW_STEPS.map(({ icon: Icon, step, title, body }) => (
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

            {/* Campaign brief */}
            <DocSection id="campaign-brief" title="Writing a Great Campaign Brief">
                <p>
                    Your brief is what creators see when deciding whether to join your campaign. A clear, compelling brief attracts better creators and results in higher-quality content.
                </p>
                <DocH3>Required brief fields</DocH3>
                <ul className="space-y-2 mt-2">
                    {[
                        ["Brand name & description", "Who you are and what you sell — in plain language."],
                        ["Key message", "The single most important thing you want viewers to take away."],
                        ["Content direction", "Tone (fun, informative, aspirational), format (talking-head, review, skit), and any visual must-haves."],
                        ["Dos and don'ts", "What must be included, what must be avoided. Example: 'Must mention price. Do not compare to competitor brands.'"],
                        ["Campaign niche(s)", "Which content niches should your campaign target (e.g. Fashion, Fintech, Comedy)."],
                        ["Platform(s)", "Which social platforms are in scope."],
                        ["Budget", "Total campaign budget in Naira. Determines creator pool size."],
                    ].map(([term, def]) => (
                        <li key={term} className="flex gap-3 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-accent-app flex-shrink-0 mt-0.5" />
                            <span><strong className="text-app">{term}:</strong> {def}</span>
                        </li>
                    ))}
                </ul>
                <DocCallout accent>
                    Brands that provide clear briefs with specific dos and don'ts see an average of 34% higher content compliance rates and 22% higher view-to-verified ratios.
                </DocCallout>
            </DocSection>

            {/* Targeting */}
            <DocSection id="targeting" title="Targeting Options">
                <DocH3>Niche targeting</DocH3>
                <p>Select one or more of ViewPay's 24 creator niches to ensure your campaign is seen by creators whose content naturally reaches your target demographic.</p>
                <DocH3>Platform targeting</DocH3>
                <p>Restrict campaigns to specific platforms — TikTok only, Instagram + YouTube, Facebook + Instagram, all five, etc. CPM rates are calculated per platform based on market rates.</p>
                <DocH3>State targeting</DocH3>
                <p>Target creators by state of residence. Useful for local campaigns — FMCG brands targeting Lagos, telecom brands targeting Northern states, or regional events.</p>
                <DocH3>Audience size filters</DocH3>
                <p>Filter creator pool by follower count range (e.g., nano: under 10K, micro: 10K–100K, mid-tier: 100K+). Note: smaller creators often deliver higher engagement-to-view ratios.</p>
            </DocSection>

            {/* Verification */}
            <DocSection id="verification" title="View Verification">
                <p>
                    ViewPay's verification engine ensures you pay only for genuine human views. It runs continuously during the campaign window.
                </p>
                <ul className="space-y-2 mt-4">
                    {[
                        "Bot and script detection via IP fingerprinting and behavioural signals.",
                        "Minimum platform-specific watch-time thresholds.",
                        "View-velocity anomaly detection — sudden spikes flag suspected artificial inflation.",
                        "Cross-device deduplication to prevent the same viewer being counted multiple times.",
                    ].map((item, i) => (
                        <li key={i} className="flex gap-3 text-sm">
                            <ShieldCheck className="h-4 w-4 text-accent-app flex-shrink-0 mt-0.5" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
                <p className="mt-4">
                    For full technical details, see the{" "}
                    <Link to="/resources/verification" className="text-accent-app hover:underline underline-offset-2">
                        Verification Methodology
                    </Link>.
                </p>
            </DocSection>

            {/* Pricing */}
            <DocSection id="pricing" title="Pricing & Billing">
                <DocH3>CPM model</DocH3>
                <p>
                    You set a CPM (cost per 1,000 verified views) when creating a campaign. ViewPay charges a <strong className="text-app">15% platform fee</strong> on top of the CPM paid to creators. Creators receive 85%.
                </p>
                <DocH3>Billing cycle</DocH3>
                <p>
                    Budget is held in escrow when a campaign is approved. After the campaign closes and views are fully verified, the used amount is debited and unused budget is returned within 5 business days.
                </p>
                <DocH3>Payment methods</DocH3>
                <p>
                    Bank transfer (NIBSS/NIP), debit card (Naira), and corporate credit. Enterprise clients can be invoiced on net-30 terms.
                </p>
                <DocCallout>
                    Minimum campaign budget: <strong className="text-app">₦150,000</strong>. ViewPay does not charge setup fees or monthly platform fees.
                </DocCallout>
            </DocSection>

            {/* Reporting */}
            <DocSection id="reporting" title="Reporting">
                <p>Every campaign delivers a post-campaign report including:</p>
                <ul className="space-y-2 mt-4">
                    {[
                        "Total verified views and raw views (with verification rate).",
                        "Actual CPM and total spend.",
                        "Creator-level breakdown: each creator's verified views and payout.",
                        "Platform split: views by TikTok, Instagram, YouTube, X.",
                        "View timeline: daily verified view curve over the campaign window.",
                        "Content compliance rate and any flagged content details.",
                    ].map((item, i) => (
                        <li key={i} className="flex gap-3 text-sm">
                            <BarChart2 className="h-4 w-4 text-accent-app flex-shrink-0 mt-0.5" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
                <p className="mt-4">Live dashboard access is available throughout the campaign window via your brand account.</p>
            </DocSection>

            {/* FAQ */}
            <DocSection id="faq" title="Frequently Asked Questions">
                <div className="space-y-3">
                    {FAQS.map((item) => <FaqItem key={item.q} {...item} />)}
                </div>
            </DocSection>

            {/* CTA */}
            <div className="mt-4 rounded-3xl border border-app bg-app-2/30 p-8 text-center">
                <h3 className="font-heading text-2xl font-bold text-app mb-2">Ready to launch your first campaign?</h3>
                <p className="text-app-2 text-sm mb-6">No agency fees. No flat retainers. Pay only for real views.</p>
                <button
                    onClick={() => openAuth("brand-entry")}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-accent-app text-on-accent font-bold text-sm hover:bg-accent-app-hover transition-all hover:scale-[1.02] active:scale-[0.97] accent-glow"
                >
                    Register as a brand <ArrowRight className="h-4 w-4" />
                </button>
            </div>
        </DocPageLayout>
    );
}
