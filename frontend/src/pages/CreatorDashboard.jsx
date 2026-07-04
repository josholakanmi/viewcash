import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard, Megaphone, Banknote, Share2, Settings,
    Sun, Moon, Bell, LogOut, Menu, X, ChevronRight,
    Eye, Music, Instagram, Youtube, Twitter, Facebook,
    Clock, CheckCircle2, Plus, Wallet, BarChart2,
    TrendingUp, AlertCircle, ExternalLink, ArrowUpRight,
    Info, BookOpen, ShieldCheck, FileText,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useMode } from "@/contexts/ModeContext";
import { useAuthModal } from "@/contexts/AuthContext";

const NAV = [
    { id: "overview",  label: "Overview",        Icon: LayoutDashboard },
    { id: "campaigns", label: "Campaigns",        Icon: Megaphone },
    { id: "earnings",  label: "Earnings",         Icon: Banknote },
    { id: "socials",   label: "Social Accounts",  Icon: Share2 },
    { id: "settings",  label: "Settings",         Icon: Settings },
];

const PLATFORM_ICONS = { tiktok: Music, instagram: Instagram, youtube: Youtube, twitter: Twitter, facebook: Facebook };

function StatCard({ label, value, sub, Icon, accent }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-surface border border-app rounded-2xl p-5 flex flex-col gap-3"
        >
            <div className="flex items-center justify-between">
                <p className="text-app-3 text-xs uppercase tracking-[0.15em] font-bold">{label}</p>
                <div className="h-8 w-8 rounded-xl flex items-center justify-center"
                    style={{ background: "color-mix(in srgb, var(--brand-accent) 12%, transparent)" }}>
                    <Icon className="h-4 w-4" style={{ color: "var(--brand-accent)" }} />
                </div>
            </div>
            <div>
                <p className="font-heading text-3xl font-bold text-app tracking-tight">{value}</p>
                {sub && <p className="text-app-3 text-xs mt-0.5">{sub}</p>}
            </div>
            {accent && (
                <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "var(--brand-accent)" }}>
                    <TrendingUp className="h-3 w-3" />{accent}
                </div>
            )}
        </motion.div>
    );
}

function EmptyState({ icon: Icon, title, desc, action, onAction }) {
    return (
        <div className="flex flex-col items-center text-center py-12 px-6">
            <div className="h-14 w-14 rounded-2xl flex items-center justify-center mb-4 border border-app"
                style={{ background: "color-mix(in srgb, var(--brand-accent) 8%, transparent)" }}>
                <Icon className="h-6 w-6" style={{ color: "var(--brand-accent)" }} />
            </div>
            <h4 className="font-heading font-bold text-app text-base mb-1">{title}</h4>
            <p className="text-app-2 text-sm max-w-xs leading-relaxed mb-4">{desc}</p>
            {action && (
                <button onClick={onAction}
                    className="h-9 px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all hover:opacity-80"
                    style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>
                    {action}
                </button>
            )}
        </div>
    );
}

function ChecklistItem({ done, label }) {
    return (
        <div className="flex items-center gap-3 py-2">
            <div className={`h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0 border transition-all ${done ? "border-transparent" : "border-app"}`}
                style={done ? { background: "var(--brand-accent)" } : {}}>
                {done && <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "var(--on-accent)" }} />}
            </div>
            <span className={`text-sm ${done ? "text-app-2 line-through" : "text-app"}`}>{label}</span>
        </div>
    );
}

function InfoBanner({ children }) {
    return (
        <div className="rounded-2xl border px-4 py-3 flex items-start gap-3"
            style={{ background: "color-mix(in srgb, var(--brand-accent) 6%, transparent)", borderColor: "color-mix(in srgb, var(--brand-accent) 25%, transparent)" }}>
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: "var(--brand-accent)" }} />
            <div className="text-sm text-app-2">{children}</div>
        </div>
    );
}

function ToggleRow({ label, sub, enabled, onToggle }) {
    return (
        <div className="flex items-center justify-between py-3">
            <div>
                <p className="text-app text-sm font-medium">{label}</p>
                {sub && <p className="text-app-3 text-xs mt-0.5">{sub}</p>}
            </div>
            <button onClick={onToggle} aria-pressed={enabled}
                className="relative h-6 w-11 rounded-full transition-all flex-shrink-0 ml-4"
                style={enabled ? { background: "var(--brand-accent)" } : { background: "color-mix(in srgb, var(--text-tertiary) 30%, transparent)" }}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${enabled ? "left-[22px]" : "left-0.5"}`} />
            </button>
        </div>
    );
}

export default function CreatorDashboard() {
    const { toggleTheme, isDark } = useTheme();
    const { setMode } = useMode();
    const { user, logout } = useAuthModal();
    const navigate = useNavigate();
    const [activeNav, setActiveNav]     = useState("overview");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [campaignTab, setCampaignTab] = useState("Available");
    const [notifPrefs, setNotifPrefs]   = useState({ campaigns: true, earnings: true, disputes: true, marketing: false });

    useEffect(() => { setMode("creator"); }, [setMode]);

    const handleLogout = () => { logout(); navigate("/"); };
    const toggleNotif  = key => setNotifPrefs(p => ({ ...p, [key]: !p[key] }));

    const displayName  = user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email : "Creator";
    const niche        = user?.niche   || "Content Creator";
    const status       = user?.status  || "pending";
    const socials      = user?.social_analytics || {};
    const linkedCount  = Object.values(socials).filter(Boolean).length;
    const approved     = status !== "pending";
    const maskedAcct   = user?.accountNumber
        ? `${"•".repeat(Math.max(0, user.accountNumber.length - 4))}${user.accountNumber.slice(-4)}`
        : null;

    const Sidebar = ({ mobile }) => (
        <aside className={`${mobile ? "fixed inset-0 z-40 flex" : "hidden lg:flex flex-col w-64 fixed top-0 left-0 h-full z-30"}`}>
            {mobile && <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />}
            <div className={`${mobile ? "relative z-10 w-64 h-full flex flex-col" : "flex flex-col h-full w-full"} bg-app-2 border-r border-app`}>
                <div className="flex items-center justify-between px-5 py-5 border-b border-app">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg flex items-center justify-center font-black text-[11px]"
                            style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>VP</div>
                        <span className="font-heading font-bold text-app text-sm tracking-tight">ViewPay Africa</span>
                    </Link>
                    {mobile && <button onClick={() => setSidebarOpen(false)} className="text-app-3 hover:text-app transition-colors"><X className="h-5 w-5" /></button>}
                </div>
                <div className="px-4 py-4 border-b border-app">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                            style={{ background: "var(--brand-primary)", color: "var(--text-primary)" }}>
                            {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-app text-sm font-semibold truncate">{displayName}</p>
                            <p className="text-app-3 text-[10px] truncate">{niche}</p>
                        </div>
                    </div>
                </div>
                <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                    {NAV.map(({ id, label, Icon }) => {
                        const active = activeNav === id;
                        return (
                            <button key={id} onClick={() => { setActiveNav(id); setSidebarOpen(false); }}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${active ? "" : "text-app-2 hover:text-app hover:bg-surface"}`}
                                style={active ? { background: "var(--brand-accent)", color: "var(--on-accent)" } : {}}>
                                <Icon className="h-4 w-4 flex-shrink-0" />{label}
                            </button>
                        );
                    })}
                </nav>
                <div className="px-3 py-4 border-t border-app space-y-0.5">
                    <button onClick={toggleTheme}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-app-2 hover:text-app hover:bg-surface transition-all">
                        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        {isDark ? "Light Mode" : "Dark Mode"}
                    </button>
                    <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-app-2 hover:text-red-500 hover:bg-red-500/10 transition-all">
                        <LogOut className="h-4 w-4" />Log Out
                    </button>
                </div>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen bg-app text-app">
            <Sidebar />
            <AnimatePresence>{sidebarOpen && <Sidebar mobile />}</AnimatePresence>

            <div className="lg:ml-64 flex flex-col min-h-screen">
                <header className="sticky top-0 z-20 bg-app border-b border-app flex items-center justify-between px-5 h-16 gap-4">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-app-2 hover:text-app transition-colors">
                            <Menu className="h-5 w-5" />
                        </button>
                        <div>
                            <p className="font-heading font-bold text-app text-base leading-tight">{NAV.find(n => n.id === activeNav)?.label}</p>
                            <p className="text-app-3 text-[10px] uppercase tracking-wider hidden sm:block">Creator Dashboard</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={toggleTheme}
                            className="h-9 w-9 rounded-xl border border-app flex items-center justify-center text-app-2 hover:text-app hover:bg-surface transition-all">
                            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </button>
                        <button className="h-9 w-9 rounded-xl border border-app flex items-center justify-center text-app-2 hover:text-app hover:bg-surface transition-all relative">
                            <Bell className="h-4 w-4" />
                            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full" style={{ background: "var(--brand-accent)" }} />
                        </button>
                    </div>
                </header>

                <main className="flex-1 p-5 lg:p-8 max-w-5xl">

                    {status === "pending" && (
                        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="mb-6 rounded-2xl border px-5 py-4 flex items-start gap-3"
                            style={{ background: "color-mix(in srgb, var(--brand-accent) 6%, transparent)", borderColor: "color-mix(in srgb, var(--brand-accent) 25%, transparent)" }}>
                            <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: "var(--brand-accent)" }} />
                            <div>
                                <p className="font-semibold text-app text-sm">Account under review</p>
                                <p className="text-app-2 text-xs mt-0.5">We're verifying your details. You'll receive an email within 24 hours once approved. Campaigns will unlock after approval.</p>
                            </div>
                        </motion.div>
                    )}

                    <AnimatePresence mode="wait">

                        {/* ── Overview ── */}
                        {activeNav === "overview" && (
                            <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <div>
                                    <h2 className="font-heading text-2xl font-bold text-app tracking-tight">
                                        Welcome back{displayName ? `, ${displayName.split(" ")[0]}` : ""}
                                    </h2>
                                    <p className="text-app-2 text-sm mt-0.5">Here's how your ViewPay account is doing.</p>
                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                    <StatCard label="Total Views" value="0" sub="Lifetime verified" Icon={Eye} accent="Campaigns pending" />
                                    <StatCard label="Earnings" value="₦0" sub="All-time (85% share)" Icon={Wallet} accent="Payouts on approval" />
                                    <StatCard label="Campaigns" value="0" sub="Active" Icon={Megaphone} accent="Opens after review" />
                                    <StatCard label="Platforms" value={linkedCount > 0 ? linkedCount : "0"} sub={`of 5 connected`} Icon={Share2} />
                                </div>

                                <div className="bg-surface border border-app rounded-2xl p-6">
                                    <h3 className="font-heading font-bold text-app text-base mb-4 flex items-center gap-2">
                                        <BarChart2 className="h-4 w-4" style={{ color: "var(--brand-accent)" }} />
                                        Getting Started
                                    </h3>
                                    <div className="divide-y divide-app">
                                        <ChecklistItem done label="Create your creator account" />
                                        <ChecklistItem done={approved} label="Account review — under 24 hours" />
                                        <ChecklistItem done={linkedCount > 0} label="Connect at least one social account" />
                                        <ChecklistItem done={false} label="Receive your first campaign invite" />
                                        <ChecklistItem done={false} label="Earn your first ₦ payout" />
                                    </div>
                                </div>

                                <div className="grid lg:grid-cols-2 gap-4">
                                    <div className="bg-surface border border-app rounded-2xl p-5">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-heading font-bold text-app text-sm">Social Accounts</h3>
                                            <button onClick={() => setActiveNav("socials")} className="text-xs font-semibold flex items-center gap-1 hover:opacity-70 transition-all" style={{ color: "var(--brand-accent)" }}>
                                                Manage <ChevronRight className="h-3 w-3" />
                                            </button>
                                        </div>
                                        {linkedCount === 0 ? (
                                            <EmptyState icon={Share2} title="No accounts linked"
                                                desc="Connect TikTok, Instagram, Facebook, YouTube or X to get matched with campaigns. No follower minimum required."
                                                action={<><Plus className="h-3.5 w-3.5" />Connect Account</>}
                                                onAction={() => setActiveNav("socials")} />
                                        ) : (
                                            <div className="space-y-2">
                                                {Object.entries(socials).filter(([, v]) => v).map(([key, data]) => {
                                                    const PIcon = PLATFORM_ICONS[key] || Share2;
                                                    return (
                                                        <div key={key} className="flex items-center gap-3 p-3 rounded-xl border border-app">
                                                            <PIcon className="h-4 w-4 text-app-2" />
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-app text-sm font-medium truncate">{data.username}</p>
                                                                {data.followers != null && <p className="text-app-3 text-[10px]">{Number(data.followers).toLocaleString()} followers</p>}
                                                            </div>
                                                            <CheckCircle2 className="h-4 w-4 flex-shrink-0" style={{ color: "var(--brand-accent)" }} />
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>

                                    <div className="bg-surface border border-app rounded-2xl p-5">
                                        <h3 className="font-heading font-bold text-app text-sm mb-4">Recent Activity</h3>
                                        <EmptyState icon={Clock} title="No activity yet"
                                            desc="Your campaign views, earnings, and payout history will appear here." />
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ── Campaigns ── */}
                        {activeNav === "campaigns" && (
                            <motion.div key="campaigns" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <div>
                                    <h2 className="font-heading text-2xl font-bold text-app tracking-tight">Campaigns</h2>
                                    <p className="text-app-2 text-sm mt-0.5">Brand campaigns matched to your niche and audience.</p>
                                </div>

                                <InfoBanner>
                                    Your <strong className="text-app">verified view count</strong> may be lower than the raw platform count — bots and invalid traffic are filtered automatically.{" "}
                                    <Link to="/resources/verification" className="font-semibold underline underline-offset-2" style={{ color: "var(--brand-accent)" }}>
                                        Read the Verification Methodology →
                                    </Link>
                                </InfoBanner>

                                <div className="bg-surface border border-app rounded-2xl overflow-hidden">
                                    <div className="flex gap-1 p-4 border-b border-app">
                                        {["Available", "Active", "Completed"].map(tab => (
                                            <button key={tab} onClick={() => setCampaignTab(tab)}
                                                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${campaignTab === tab ? "" : "text-app-2 hover:text-app hover:bg-app-2"}`}
                                                style={campaignTab === tab ? { background: "var(--brand-accent)", color: "var(--on-accent)" } : {}}>
                                                {tab}
                                            </button>
                                        ))}
                                    </div>
                                    <EmptyState icon={Megaphone}
                                        title={`No ${campaignTab.toLowerCase()} campaigns`}
                                        desc={
                                            status === "pending"
                                                ? "Campaign matching will open once your account is approved. Check back within 24 hours."
                                                : campaignTab === "Available"
                                                    ? "No campaigns are currently available for your niche. We'll notify you when new ones go live."
                                                    : campaignTab === "Active"
                                                        ? "You have no active campaigns. Accept an available campaign to get started."
                                                        : "Completed campaigns with verified view totals and earnings summaries will appear here."
                                        }
                                    />
                                </div>

                                <div className="bg-surface border border-app rounded-2xl p-5 text-sm space-y-2">
                                    <p className="text-app font-semibold text-xs uppercase tracking-[0.12em]">How campaign earnings work</p>
                                    <p className="text-app-2">You earn <strong className="text-app">85%</strong> of the campaign CPM rate for every 1,000 verified views your content generates. Payouts are made within <strong className="text-app">48 hours</strong> of each campaign cycle closure to your registered Nigerian bank account.</p>
                                    <Link to="/resources/creator-guide" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--brand-accent)" }}>
                                        <BookOpen className="h-3.5 w-3.5" />Read Creator Guide
                                    </Link>
                                </div>
                            </motion.div>
                        )}

                        {/* ── Earnings ── */}
                        {activeNav === "earnings" && (
                            <motion.div key="earnings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <h2 className="font-heading text-2xl font-bold text-app tracking-tight">Earnings</h2>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {[
                                        { label: "Total Earned", value: "₦0", sub: "All campaigns", Icon: Wallet },
                                        { label: "Pending Payout", value: "₦0", sub: "Next 48-hr cycle", Icon: Clock },
                                        { label: "Withdrawn", value: "₦0", sub: "To bank account", Icon: ArrowUpRight },
                                    ].map(c => (
                                        <div key={c.label} className="bg-surface border border-app rounded-2xl p-5">
                                            <div className="flex items-center gap-2 mb-2">
                                                <c.Icon className="h-4 w-4 text-app-3" />
                                                <p className="text-app-3 text-xs uppercase tracking-[0.15em] font-bold">{c.label}</p>
                                            </div>
                                            <p className="font-heading text-3xl font-bold text-app">{c.value}</p>
                                            {c.sub && <p className="text-app-3 text-xs mt-1">{c.sub}</p>}
                                        </div>
                                    ))}
                                </div>

                                {/* Earnings breakdown */}
                                <div className="bg-surface border border-app rounded-2xl p-6">
                                    <h3 className="font-heading font-bold text-app text-sm mb-4 flex items-center gap-2">
                                        <Info className="h-4 w-4" style={{ color: "var(--brand-accent)" }} />
                                        How Your Earnings Are Calculated
                                    </h3>
                                    <div className="grid sm:grid-cols-3 gap-3 mb-5">
                                        {[
                                            { label: "Your Share", value: "85%", desc: "Of the campaign CPM rate", highlight: true },
                                            { label: "Platform Fee", value: "15%", desc: "ViewPay service fee" },
                                            { label: "Payout Timeline", value: "48 hrs", desc: "After each campaign cycle closes" },
                                        ].map(s => (
                                            <div key={s.label} className="p-4 rounded-xl border border-app text-center">
                                                <p className="font-heading text-2xl font-bold"
                                                    style={{ color: s.highlight ? "var(--brand-accent)" : undefined }}>
                                                    {s.value}
                                                </p>
                                                <p className="text-app text-xs font-semibold mt-0.5">{s.label}</p>
                                                <p className="text-app-3 text-xs mt-1">{s.desc}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="p-3 rounded-xl border border-app bg-surface text-xs text-app-3">
                                        Earnings formula: <span className="font-mono text-app-2">Verified Views ÷ 1,000 × Campaign CPM × 0.85</span>
                                    </div>
                                </div>

                                <div className="bg-surface border border-app rounded-2xl p-5">
                                    <h3 className="font-heading font-bold text-app text-sm mb-3">Earnings History</h3>
                                    <EmptyState icon={BarChart2} title="No earnings yet"
                                        desc="Your earnings will appear here once you participate in your first campaign." />
                                </div>

                                {/* Payout account */}
                                <div className="bg-surface border border-app rounded-2xl p-5 space-y-4">
                                    <h3 className="font-heading font-bold text-app text-sm">Payout Account</h3>
                                    <div className="flex items-center gap-3 p-4 rounded-xl border border-app">
                                        <Banknote className="h-5 w-5 text-app-3" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-app text-sm font-medium">{user?.bankName || "Nigerian bank account"}</p>
                                            {maskedAcct && <p className="text-app-3 text-xs font-mono mt-0.5">{maskedAcct}</p>}
                                            <p className="text-app-3 text-xs mt-1">Payouts sent within 48 hours of each campaign cycle closure</p>
                                        </div>
                                        <CheckCircle2 className="h-4 w-4 flex-shrink-0" style={{ color: "var(--brand-accent)" }} />
                                    </div>
                                    <div className="space-y-2.5">
                                        <div className="flex items-start gap-2.5 text-xs text-app-2">
                                            <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-app-3" />
                                            <p>
                                                <strong className="text-app">Payment disputes:</strong> You have <strong className="text-app">7 calendar days</strong> after a campaign closes to raise a dispute. After this window, payment records are finalised and cannot be adjusted.{" "}
                                                <Link to="/legal/refund" className="font-semibold underline underline-offset-2" style={{ color: "var(--brand-accent)" }}>
                                                    Refund Policy →
                                                </Link>
                                            </p>
                                        </div>
                                        <div className="flex items-start gap-2.5 text-xs text-app-2">
                                            <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-app-3" />
                                            <p>
                                                <strong className="text-app">Tax responsibility:</strong> You are solely responsible for any applicable income tax on earnings received. ViewPay does not withhold tax on creator payouts.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ── Social Accounts ── */}
                        {activeNav === "socials" && (
                            <motion.div key="socials" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <div>
                                    <h2 className="font-heading text-2xl font-bold text-app tracking-tight">Social Accounts</h2>
                                    <p className="text-app-2 text-sm mt-0.5">Connect your platforms to get matched with brand campaigns.</p>
                                </div>

                                {linkedCount < 5 && (
                                    <InfoBanner>
                                        <strong className="text-app">Connect all 5 platforms</strong> to unlock significantly more campaign matches. ViewPay has <strong className="text-app">no follower minimum</strong> — any account size qualifies.
                                    </InfoBanner>
                                )}

                                {[
                                    { key: "tiktok",    label: "TikTok",      Icon: Music },
                                    { key: "instagram", label: "Instagram",   Icon: Instagram },
                                    { key: "facebook",  label: "Facebook",    Icon: Facebook },
                                    { key: "youtube",   label: "YouTube",     Icon: Youtube },
                                    { key: "twitter",   label: "X / Twitter", Icon: Twitter },
                                ].map(({ key, label, Icon }) => {
                                    const data = socials[key];
                                    return (
                                        <div key={key} className="bg-surface border border-app rounded-2xl p-5 flex items-center gap-4">
                                            <div className="h-11 w-11 rounded-2xl flex items-center justify-center flex-shrink-0 border border-app">
                                                <Icon className="h-5 w-5 text-app-2" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-app font-semibold text-sm">{label}</p>
                                                {data ? (
                                                    <div>
                                                        <p className="text-app-2 text-xs">{data.username}</p>
                                                        {data.followers != null && (
                                                            <p className="font-bold text-sm mt-0.5" style={{ color: "var(--brand-accent)" }}>
                                                                {Number(data.followers).toLocaleString()}{" "}
                                                                <span className="font-normal text-app-3 text-xs">followers</span>
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <p className="text-app-3 text-xs">Not connected · No follower minimum required</p>
                                                )}
                                            </div>
                                            {data ? (
                                                <span className="text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 flex-shrink-0"
                                                    style={{ background: "color-mix(in srgb, var(--brand-accent) 12%, transparent)", color: "var(--brand-accent)" }}>
                                                    <CheckCircle2 className="h-3 w-3" />Connected
                                                </span>
                                            ) : (
                                                <button className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-app hover:bg-app-2 transition-all text-app-2 flex items-center gap-1.5 flex-shrink-0">
                                                    <Plus className="h-3 w-3" />Connect
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}

                                <div className="bg-surface border border-app rounded-2xl p-5 space-y-3">
                                    <p className="text-app font-semibold text-sm flex items-center gap-2">
                                        <ShieldCheck className="h-4 w-4" style={{ color: "var(--brand-accent)" }} />
                                        About view verification
                                    </p>
                                    <p className="text-app-2 text-sm">ViewPay cross-validates your social platform view counts against multiple signals to filter out bots and invalid traffic. Your verified view count is typically <strong className="text-app">8–30% lower</strong> than the raw platform count — this is expected and explained in detail in our methodology.</p>
                                    <Link to="/resources/verification" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--brand-accent)" }}>
                                        Read Verification Methodology <ExternalLink className="h-3 w-3" />
                                    </Link>
                                </div>
                            </motion.div>
                        )}

                        {/* ── Settings ── */}
                        {activeNav === "settings" && (
                            <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <h2 className="font-heading text-2xl font-bold text-app tracking-tight">Settings</h2>

                                {/* Profile */}
                                <div className="bg-surface border border-app rounded-2xl p-6 space-y-4">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em]">Profile</h3>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {[
                                            { label: "Full Name",  value: displayName },
                                            { label: "Email",      value: user?.email },
                                            { label: "Phone",      value: user?.phone },
                                            { label: "Niche",      value: user?.niche },
                                            { label: "State",      value: user?.state },
                                            { label: "Status",     value: status === "pending" ? "Under Review" : "Active" },
                                        ].map(f => (
                                            <div key={f.label}>
                                                <p className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold mb-1">{f.label}</p>
                                                <p className="text-app text-sm font-medium">{f.value || "—"}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Notifications */}
                                <div className="bg-surface border border-app rounded-2xl p-6">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em] mb-2">Notifications</h3>
                                    <div className="divide-y divide-app">
                                        <ToggleRow label="New campaign available" sub="Get notified when a campaign matches your niche" enabled={notifPrefs.campaigns} onToggle={() => toggleNotif("campaigns")} />
                                        <ToggleRow label="Earnings & payouts" sub="Payout confirmations and balance updates" enabled={notifPrefs.earnings} onToggle={() => toggleNotif("earnings")} />
                                        <ToggleRow label="Dispute updates" sub="Status changes on payment disputes you've raised" enabled={notifPrefs.disputes} onToggle={() => toggleNotif("disputes")} />
                                        <ToggleRow label="Product announcements" sub="New features and platform updates" enabled={notifPrefs.marketing} onToggle={() => toggleNotif("marketing")} />
                                    </div>
                                </div>

                                {/* ARCON compliance reminder */}
                                <div className="bg-surface border border-app rounded-2xl p-6">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em] mb-3 flex items-center gap-2">
                                        <ShieldCheck className="h-4 w-4" style={{ color: "var(--brand-accent)" }} />
                                        ARCON Compliance Reminder
                                    </h3>
                                    <p className="text-app-2 text-sm mb-3">
                                        Nigerian Advertising Regulatory Council (ARCON) guidelines require you to clearly disclose when content is sponsored. Non-disclosure can result in campaign disqualification and account review.
                                    </p>
                                    <ul className="text-app-3 text-xs space-y-1.5 list-disc list-inside mb-3">
                                        <li>Use <span className="font-mono text-app-2">#Ad</span>, <span className="font-mono text-app-2">#Sponsored</span>, or <span className="font-mono text-app-2">#PaidPartnership</span> in your post.</li>
                                        <li>Disclosure must be prominent — not buried in a long list of tags.</li>
                                        <li>Non-compliant content may be removed from campaign tracking.</li>
                                    </ul>
                                    <Link to="/resources/creator-guide" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--brand-accent)" }}>
                                        <BookOpen className="h-3.5 w-3.5" />Read Creator Guide
                                    </Link>
                                </div>

                                {/* Appearance */}
                                <div className="bg-surface border border-app rounded-2xl p-6">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em] mb-4">Appearance</h3>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-app text-sm font-medium">Theme</p>
                                            <p className="text-app-3 text-xs">{isDark ? "Dark mode — easy on the eyes at night" : "Light mode — bright and clean"}</p>
                                        </div>
                                        <button onClick={toggleTheme}
                                            className="flex items-center gap-2 h-10 px-4 rounded-xl border border-app hover:bg-app-2 transition-all text-sm font-medium text-app">
                                            {isDark ? <><Sun className="h-4 w-4" /> Light</> : <><Moon className="h-4 w-4" /> Dark</>}
                                        </button>
                                    </div>
                                </div>

                                {/* Resources & Legal */}
                                <div className="bg-surface border border-app rounded-2xl p-6">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em] mb-3">Resources & Legal</h3>
                                    <div className="space-y-1">
                                        {[
                                            { label: "Creator Guide",             to: "/resources/creator-guide",  Icon: BookOpen },
                                            { label: "Verification Methodology",  to: "/resources/verification",   Icon: ShieldCheck },
                                            { label: "Terms of Service",          to: "/legal/terms",              Icon: FileText },
                                            { label: "Privacy Policy",            to: "/legal/privacy",            Icon: FileText },
                                            { label: "Refund Policy",             to: "/legal/refund",             Icon: FileText },
                                        ].map(l => (
                                            <Link key={l.label} to={l.to}
                                                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-app-2 transition-all text-sm text-app-2 hover:text-app">
                                                <l.Icon className="h-4 w-4 text-app-3 flex-shrink-0" />
                                                {l.label}
                                                <ExternalLink className="h-3 w-3 ml-auto text-app-3" />
                                            </Link>
                                        ))}
                                    </div>
                                </div>

                                {/* Danger */}
                                <div className="bg-surface border border-red-500/20 rounded-2xl p-6">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em] mb-3">Account</h3>
                                    <button onClick={handleLogout}
                                        className="flex items-center gap-2 h-10 px-4 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all text-sm font-medium">
                                        <LogOut className="h-4 w-4" /> Log Out
                                    </button>
                                </div>
                            </motion.div>
                        )}

                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
}
