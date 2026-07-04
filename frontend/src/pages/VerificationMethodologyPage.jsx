import { ShieldCheck, AlertTriangle, Activity, Cpu, Globe, Clock } from "lucide-react";
import DocPageLayout, { DocSection, DocH3, DocCallout } from "@/components/DocPageLayout";

const SECTIONS = [
    { id: "overview",      label: "Overview" },
    { id: "what-counts",   label: "What Counts as a View" },
    { id: "signals",       label: "Detection Signals" },
    { id: "platform",      label: "Platform-Specific Rules" },
    { id: "disputes",      label: "Disputes & Appeals" },
    { id: "updates",       label: "Methodology Updates" },
];

const SIGNALS = [
    {
        icon: Globe,
        title: "IP & Network Analysis",
        body: "Each view request is analysed for IP reputation, data centre origin, VPN/proxy usage, and geographic consistency. Views originating from known bot infrastructure, hosting providers, or proxy networks are rejected.",
    },
    {
        icon: Cpu,
        title: "Device Fingerprinting",
        body: "Browser and device fingerprints are collected to detect non-human agents (headless browsers, automation scripts) and to deduplicate viewers across multiple sessions on the same device.",
    },
    {
        icon: Activity,
        title: "Behavioural Analysis",
        body: "Human viewers exhibit natural variation in watch-time, scroll patterns, and interaction timing. Statistically uniform behaviour — a hallmark of bots — triggers a rejection flag.",
    },
    {
        icon: Clock,
        title: "View Velocity Monitoring",
        body: "View-accumulation rates are measured against statistical baselines for the creator's niche and platform. Sudden, sustained spikes that deviate from organic growth patterns are flagged for manual review.",
    },
    {
        icon: ShieldCheck,
        title: "Platform API Cross-Validation",
        body: "Where platform APIs allow, ViewPay cross-references view counts and engagement signals with raw platform data to verify consistency. Discrepancies between platform-reported and independently tracked views are investigated.",
    },
    {
        icon: AlertTriangle,
        title: "Anomaly Scoring",
        body: "Each view is assigned a real-time anomaly score (0–100). Views scoring above the threshold are quarantined and excluded from verified counts. The threshold is calibrated monthly based on evolving bot patterns.",
    },
];

export default function VerificationMethodologyPage() {
    return (
        <DocPageLayout
            category="Resources"
            title="Verification Methodology"
            subtitle="How ViewPay Africa distinguishes real, human views from bot traffic — and why it matters for creators and brands alike."
            lastUpdated="May 2026"
            sections={SECTIONS}
        >
            {/* Overview */}
            <DocSection id="overview" title="Overview">
                <p>
                    The core promise of ViewPay Africa is simple: <strong className="text-app">creators get paid for real views, brands pay only for real views</strong>. The verification layer is what makes that promise credible.
                </p>
                <p>
                    View fraud — purchased views, bot loops, view-farming services — is endemic across social media platforms. Platform-reported view counts include varying proportions of non-human traffic. ViewPay runs an independent, proprietary verification engine that processes view signals in real time and produces a <em className="text-app not-italic font-semibold">verified view count</em> separate from the platform's raw count.
                </p>
                <DocCallout accent>
                    Verified view counts are typically 70–92% of raw platform view counts, depending on platform and content niche. This discount reflects eliminated bot and artificial traffic.
                </DocCallout>
                <p>
                    Only verified views are used to calculate creator earnings and brand billing. This creates a fair, transparent marketplace for both sides.
                </p>
            </DocSection>

            {/* What counts */}
            <DocSection id="what-counts" title="What Counts as a Verified View">
                <p>A view is classified as <strong className="text-app">verified</strong> when it satisfies all of the following conditions simultaneously:</p>
                <div className="grid gap-3 mt-4">
                    {[
                        { label: "Human origin", desc: "The view is attributed to a real human user, not an automated script, bot network, or non-human agent." },
                        { label: "Minimum watch time", desc: "The viewer watches a platform-specific minimum duration of the video. (See Platform-Specific Rules below.)" },
                        { label: "Unique device", desc: "The view comes from a device not already counted for the same content within the campaign window." },
                        { label: "Non-incentivised", desc: "The view is not from a click-farming service, paid-to-watch scheme, or artificial engagement pod." },
                        { label: "Within campaign window", desc: "The view occurs between the campaign start timestamp and the tracking cutoff date/time." },
                        { label: "Anomaly score below threshold", desc: "The view's real-time anomaly score is below the platform-calibrated rejection threshold." },
                    ].map(({ label, desc }) => (
                        <div key={label} className="flex gap-3 p-4 rounded-xl border border-app bg-surface/60">
                            <ShieldCheck className="h-5 w-5 text-accent-app flex-shrink-0 mt-0.5" />
                            <div>
                                <span className="font-semibold text-app text-sm">{label}: </span>
                                <span className="text-sm text-app-2">{desc}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </DocSection>

            {/* Detection signals */}
            <DocSection id="signals" title="Detection Signals">
                <p>
                    ViewPay's engine processes six categories of signals to score each view. These signals are evaluated simultaneously, and the combined score determines whether a view is verified or rejected.
                </p>
                <div className="grid sm:grid-cols-2 gap-4 mt-6">
                    {SIGNALS.map(({ icon: Icon, title, body }) => (
                        <div key={title} className="rounded-2xl border border-app bg-surface/60 p-5">
                            <div className="flex items-center gap-2.5 mb-3">
                                <div className="h-9 w-9 rounded-xl bg-accent-app/10 border border-accent-app/20 flex items-center justify-center flex-shrink-0">
                                    <Icon className="h-4.5 w-4.5 text-accent-app" />
                                </div>
                                <h4 className="font-heading text-sm font-bold text-app">{title}</h4>
                            </div>
                            <p className="text-xs text-app-2 leading-relaxed">{body}</p>
                        </div>
                    ))}
                </div>
            </DocSection>

            {/* Platform-specific rules */}
            <DocSection id="platform" title="Platform-Specific Rules">
                <DocCallout>
                    Social platforms apply their own view-counting rules before ViewPay receives data. Our verification adds an additional independent layer on top.
                </DocCallout>

                <div className="overflow-x-auto mt-4">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="border-b border-app">
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3 pr-6">Platform</th>
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3 pr-6">Min. watch time (platform rule)</th>
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3">ViewPay additional filter</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-app">
                            {[
                                ["TikTok", "Any duration (platform counts even 1-second plays)", "Minimum 3 seconds of actual watch time required"],
                                ["Instagram Reels", "3 seconds (Meta standard)", "Cross-checked with engagement velocity for anomalies"],
                                ["Instagram Feed", "3 seconds", "Slower platform API — 6-hour verification delay applied"],
                                ["Facebook Reels/Video", "3 seconds continuous play (Meta standard)", "Unique-viewer deduplication via Meta Graph API; reaction velocity analysed"],
                                ["YouTube Shorts", "Platform applies own filter", "ViewPay applies deduplication across mobile and desktop"],
                                ["YouTube (long-form)", "30 seconds", "Watch-time histogram cross-validation where API permits"],
                                ["X (Twitter)", "2 seconds + 50% in viewport", "View velocity analysis; X data treated as indicative only"],
                            ].map(([platform, minWatch, vpFilter]) => (
                                <tr key={platform}>
                                    <td className="py-3 pr-6 font-semibold text-app">{platform}</td>
                                    <td className="py-3 pr-6 text-app-2">{minWatch}</td>
                                    <td className="py-3 text-app-2">{vpFilter}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </DocSection>

            {/* Disputes */}
            <DocSection id="disputes" title="Disputes & Appeals">
                <DocH3>Creator disputes</DocH3>
                <p>
                    If you believe your verified view count is significantly lower than your actual authentic audience, you may raise a dispute through your creator dashboard within <strong className="text-app">7 days</strong> of the campaign closing. Our team will review the raw signal data and, where appropriate, re-score the view batch.
                </p>
                <DocH3>Brand disputes</DocH3>
                <p>
                    Brands may flag suspected view inflation on specific creator submissions within <strong className="text-app">48 hours</strong> of content going live. ViewPay will manually audit the flagged submission and issue a finding within 3 business days. If inflation is confirmed, the creator is removed from the campaign and associated views are deducted.
                </p>
                <DocCallout>
                    ViewPay's verification decisions are made by algorithm first, human review second. We do not alter verified counts for commercial reasons.
                </DocCallout>
            </DocSection>

            {/* Updates */}
            <DocSection id="updates" title="Methodology Updates">
                <p>
                    Bot patterns and platform APIs evolve continuously. ViewPay updates its verification engine on a rolling basis. Major methodology changes — those affecting how verified counts are calculated — will be announced in advance and reflected in an updated version of this document.
                </p>
                <p>
                    Minor calibration updates (threshold adjustments, new signal sources) are made continuously and do not require notice. These updates only make the system more accurate.
                </p>
                <DocH3>Version history</DocH3>
                <div className="space-y-3 mt-2">
                    {[
                        { version: "v2.2", date: "May 2026", change: "Added Facebook Reels/Video support. Updated platform min watch-time table with Meta Graph API integration." },
                        { version: "v2.1", date: "May 2026", change: "Added X (Twitter) view velocity module. Updated platform min watch-time table." },
                        { version: "v2.0", date: "Jan 2026", change: "Introduced anomaly scoring system (0–100 scale). Replaced binary pass/fail bot filter." },
                        { version: "v1.0", date: "Sep 2025", change: "Initial methodology published at platform launch." },
                    ].map(({ version, date, change }) => (
                        <div key={version} className="flex gap-4 p-4 rounded-xl border border-app bg-surface/60">
                            <div className="flex-shrink-0 text-right min-w-[64px]">
                                <div className="font-mono text-xs font-bold text-accent-app">{version}</div>
                                <div className="font-mono text-[10px] text-app-3">{date}</div>
                            </div>
                            <p className="text-sm text-app-2 leading-relaxed">{change}</p>
                        </div>
                    ))}
                </div>
            </DocSection>
        </DocPageLayout>
    );
}
