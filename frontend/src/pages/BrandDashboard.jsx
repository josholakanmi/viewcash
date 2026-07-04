import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard, Megaphone, BarChart2, Users, CreditCard,
    Settings, Sun, Moon, Bell, LogOut, Menu, X,
    ChevronRight, Plus, Eye, Clock, TrendingUp,
    Building2, CheckCircle2, Wallet, ArrowUpRight, FileText,
    AlertCircle, Globe, Target, Info, BookOpen, ShieldCheck,
    Music, Instagram, Youtube, Twitter, Facebook, Banknote, MapPin,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useMode } from "@/contexts/ModeContext";
import { useAuthModal } from "@/contexts/AuthContext";

const NAV = [
    { id: "overview",  label: "Overview",  Icon: LayoutDashboard },
    { id: "campaigns", label: "Campaigns", Icon: Megaphone },
    { id: "analytics", label: "Analytics", Icon: BarChart2 },
    { id: "creators",  label: "Creators",  Icon: Users },
    { id: "billing",   label: "Billing",   Icon: CreditCard },
    { id: "settings",  label: "Settings",  Icon: Settings },
];

const NICHES = ["Tech", "Fashion", "Food & Lifestyle", "Beauty", "Sports", "Finance", "Entertainment", "Music", "Health", "Travel"];
const PLATFORMS = [
    { key: "tiktok",    label: "TikTok",      Icon: Music },
    { key: "instagram", label: "Instagram",   Icon: Instagram },
    { key: "facebook",  label: "Facebook",    Icon: Facebook },
    { key: "youtube",   label: "YouTube",     Icon: Youtube },
    { key: "twitter",   label: "X / Twitter", Icon: Twitter },
];
const AUDIENCE_SIZES = ["Any size", "1k – 10k", "10k – 100k", "100k+"];
const DURATIONS = ["7 days", "14 days", "21 days", "30 days"];
const MIN_BUDGET = 150000;

function StatCard({ label, value, sub, Icon }) {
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

function FieldInput({ label, value, onChange, type = "text", placeholder, error, prefix }) {
    return (
        <div>
            <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">{label}</label>
            <div className="relative">
                {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-3 text-sm">{prefix}</span>}
                <input
                    type={type}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    placeholder={placeholder}
                    className={`w-full h-10 rounded-xl border text-app text-sm bg-surface placeholder-app-3 outline-none transition-all focus:border-accent-app focus:ring-1 ring-accent-app ${prefix ? "pl-7 pr-3" : "px-3"} ${error ? "border-red-500" : "border-app"}`}
                />
            </div>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}

function NewCampaignModal({ onClose }) {
    const [form, setForm] = useState({
        name: "", brief: "", budget: "", cpm: "",
        niches: [], platforms: [], audienceSize: "Any size", duration: "14 days",
    });
    const [budgetErr, setBudgetErr] = useState("");

    const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
    const toggleArr = (key, val) => setForm(f => ({
        ...f,
        [key]: f[key].includes(val) ? f[key].filter(v => v !== val) : [...f[key], val],
    }));

    const handleBudget = val => {
        set("budget", val);
        const n = parseInt(val.replace(/,/g, ""), 10);
        if (val && (isNaN(n) || n < MIN_BUDGET)) {
            setBudgetErr(`Minimum campaign budget is ₦${MIN_BUDGET.toLocaleString()}`);
        } else {
            setBudgetErr("");
        }
    };

    const canSubmit = form.name && form.brief && form.budget && !budgetErr && form.niches.length > 0 && form.platforms.length > 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "var(--ui-overlay-bg)", backdropFilter: "blur(12px)" }}>
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-xl rounded-3xl border border-app overflow-y-auto max-h-[92vh]"
                style={{ background: "var(--ui-card-bg)" }}>
                <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-app">
                    <div>
                        <h3 className="font-heading font-bold text-app text-lg">New Campaign</h3>
                        <p className="text-app-3 text-xs mt-0.5">Minimum budget ₦{MIN_BUDGET.toLocaleString()}</p>
                    </div>
                    <button onClick={onClose} className="text-app-3 hover:text-app transition-colors"><X className="h-5 w-5" /></button>
                </div>

                <div className="px-6 py-5 space-y-5">

                    <FieldInput label="Campaign Name" value={form.name} onChange={v => set("name", v)} placeholder="e.g. Ramadan Product Launch" />

                    <div>
                        <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">Campaign Brief</label>
                        <textarea
                            value={form.brief}
                            onChange={e => set("brief", e.target.value)}
                            placeholder="Describe what creators should post, key messages, tone, and any restrictions..."
                            rows={3}
                            className="w-full rounded-xl border border-app text-app text-sm bg-surface placeholder-app-3 outline-none transition-all focus:border-accent-app focus:ring-1 ring-accent-app px-3 py-2.5 resize-none"
                        />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <FieldInput label="Budget (₦)" value={form.budget} onChange={handleBudget} placeholder="e.g. 500,000" prefix="₦" error={budgetErr} />
                        <FieldInput label="CPM Rate (₦ per 1,000 verified views)" value={form.cpm} onChange={v => set("cpm", v)} placeholder="e.g. 2,000" prefix="₦" />
                    </div>

                    {/* Target niches */}
                    <div>
                        <p className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold mb-2">Target Niche (select all that apply)</p>
                        <div className="flex flex-wrap gap-2">
                            {NICHES.map(n => {
                                const active = form.niches.includes(n);
                                return (
                                    <button key={n} onClick={() => toggleArr("niches", n)}
                                        className="px-3 py-1 rounded-lg text-xs font-medium border transition-all"
                                        style={active
                                            ? { background: "var(--brand-accent)", color: "var(--on-accent)", borderColor: "transparent" }
                                            : {}}>
                                        {n}
                                    </button>
                                );
                            })}
                        </div>
                        {form.niches.length === 0 && <p className="text-app-3 text-xs mt-1">Select at least one niche</p>}
                    </div>

                    {/* Target platforms */}
                    <div>
                        <p className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold mb-2">Target Platforms</p>
                        <div className="grid grid-cols-2 gap-2">
                            {PLATFORMS.map(({ key, label, Icon }) => {
                                const active = form.platforms.includes(key);
                                return (
                                    <button key={key} onClick={() => toggleArr("platforms", key)}
                                        className="flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-all"
                                        style={active
                                            ? { background: "color-mix(in srgb, var(--brand-accent) 12%, transparent)", borderColor: "var(--brand-accent)", color: "var(--brand-accent)" }
                                            : {}}>
                                        <Icon className="h-4 w-4" />
                                        <span className="text-app">{label}</span>
                                        {active && <CheckCircle2 className="h-3.5 w-3.5 ml-auto" style={{ color: "var(--brand-accent)" }} />}
                                    </button>
                                );
                            })}
                        </div>
                        {form.platforms.length === 0 && <p className="text-app-3 text-xs mt-1">Select at least one platform</p>}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        {/* Audience size */}
                        <div>
                            <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">Audience Size Filter</label>
                            <select
                                value={form.audienceSize}
                                onChange={e => set("audienceSize", e.target.value)}
                                className="w-full h-10 rounded-xl border border-app text-app text-sm bg-surface outline-none focus:border-accent-app px-3">
                                {AUDIENCE_SIZES.map(s => <option key={s}>{s}</option>)}
                            </select>
                        </div>
                        {/* Campaign duration */}
                        <div>
                            <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">Campaign Duration</label>
                            <select
                                value={form.duration}
                                onChange={e => set("duration", e.target.value)}
                                className="w-full h-10 rounded-xl border border-app text-app text-sm bg-surface outline-none focus:border-accent-app px-3">
                                {DURATIONS.map(d => <option key={d}>{d}</option>)}
                            </select>
                        </div>
                    </div>

                    <InfoBanner>
                        Campaign budgets are held in escrow and released as verified views are delivered. Unused budget is returned within <strong className="text-app">5 business days</strong> of campaign closure.{" "}
                        <Link to="/legal/refund" className="font-semibold underline underline-offset-2" style={{ color: "var(--brand-accent)" }}>Refund Policy</Link>
                    </InfoBanner>

                </div>

                <div className="px-6 pb-6 pt-2 flex items-center justify-end gap-3 border-t border-app mt-1 pt-4">
                    <button onClick={onClose}
                        className="h-10 px-5 rounded-xl border border-app text-sm font-medium text-app-2 hover:text-app hover:bg-surface transition-all">
                        Cancel
                    </button>
                    <button
                        disabled={!canSubmit}
                        className="h-10 px-5 rounded-xl text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed"
                        style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>
                        Submit Campaign
                    </button>
                </div>
            </motion.div>
        </div>
    );
}

export default function BrandDashboard() {
    const { toggleTheme, isDark } = useTheme();
    const { setMode } = useMode();
    const { user, logout } = useAuthModal();
    const navigate = useNavigate();
    const [activeNav, setActiveNav]           = useState("overview");
    const [sidebarOpen, setSidebarOpen]       = useState(false);
    const [campaignTab, setCampaignTab]       = useState("All");
    const [creatorsTab, setCreatorsTab]       = useState("All Creators");
    const [showNewCampaign, setShowNewCampaign] = useState(false);
    const [notifPrefs, setNotifPrefs]         = useState({ campaigns: true, billing: true, creators: true, disputes: true });

    useEffect(() => { setMode("brand"); }, [setMode]);

    const handleLogout = () => { logout(); navigate("/"); };
    const toggleNotif  = key => setNotifPrefs(p => ({ ...p, [key]: !p[key] }));

    const brandName   = user?.brandName   || "Your Brand";
    const industry    = user?.industry    || "Business";
    const status      = user?.status      || "pending";
    const contactName = user?.contactName || "";
    const approved    = status !== "pending";

    const Sidebar = ({ mobile }) => (
        <aside className={`${mobile ? "fixed inset-0 z-40 flex" : "hidden lg:flex flex-col w-64 fixed top-0 left-0 h-full z-30"}`}>
            {mobile && <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />}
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
                        <div className="h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                            style={{ background: "var(--brand-primary)", color: "#fff" }}>
                            {brandName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-app text-sm font-semibold truncate">{brandName}</p>
                            <p className="text-app-3 text-[10px] truncate">{industry}</p>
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
            <AnimatePresence>{showNewCampaign && <NewCampaignModal onClose={() => setShowNewCampaign(false)} />}</AnimatePresence>

            <div className="lg:ml-64 flex flex-col min-h-screen">
                <header className="sticky top-0 z-20 bg-app border-b border-app flex items-center justify-between px-5 h-16 gap-4">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-app-2 hover:text-app transition-colors">
                            <Menu className="h-5 w-5" />
                        </button>
                        <div>
                            <p className="font-heading font-bold text-app text-base leading-tight">{NAV.find(n => n.id === activeNav)?.label}</p>
                            <p className="text-app-3 text-[10px] uppercase tracking-wider hidden sm:block">Brand Dashboard</p>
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
                        <div className="h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm border border-app"
                            style={{ background: "var(--brand-primary)", color: "#fff" }}>
                            {brandName.charAt(0)}
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-5 lg:p-8 max-w-5xl">

                    {status === "pending" && (
                        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="mb-6 rounded-2xl border px-5 py-4 flex items-start gap-3"
                            style={{ background: "color-mix(in srgb, var(--brand-accent) 6%, transparent)", borderColor: "color-mix(in srgb, var(--brand-accent) 25%, transparent)" }}>
                            <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: "var(--brand-accent)" }} />
                            <div>
                                <p className="font-semibold text-app text-sm">Brand account under review</p>
                                <p className="text-app-2 text-xs mt-0.5">Our team is verifying your business details. You'll hear from us within 24 hours. Campaign creation unlocks after approval.</p>
                            </div>
                        </motion.div>
                    )}

                    <AnimatePresence mode="wait">

                        {/* ── Overview ── */}
                        {activeNav === "overview" && (
                            <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="font-heading text-2xl font-bold text-app tracking-tight">
                                            Welcome{contactName ? `, ${contactName.split(" ")[0]}` : ""}
                                        </h2>
                                        <p className="text-app-2 text-sm mt-0.5">{brandName} · {industry}</p>
                                    </div>
                                    <button onClick={() => approved && setShowNewCampaign(true)}
                                        disabled={!approved}
                                        className="flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                                        style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>
                                        <Plus className="h-4 w-4" />New Campaign
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                    <StatCard label="Campaigns"       value="0" sub="Active"        Icon={Megaphone} />
                                    <StatCard label="Verified Views"  value="0" sub="All campaigns" Icon={Eye} />
                                    <StatCard label="Budget Used"     value="₦0" sub="This month"   Icon={Wallet} />
                                    <StatCard label="Creators"        value="0" sub="Partnered"     Icon={Users} />
                                </div>

                                <div className="bg-surface border border-app rounded-2xl p-6">
                                    <h3 className="font-heading font-bold text-app text-base mb-4 flex items-center gap-2">
                                        <Target className="h-4 w-4" style={{ color: "var(--brand-accent)" }} />
                                        Getting Started
                                    </h3>
                                    <div className="divide-y divide-app">
                                        <ChecklistItem done label="Submit brand application" />
                                        <ChecklistItem done={approved} label="Account review by ViewPay team (under 24 hours)" />
                                        <ChecklistItem done={false} label="Fund your campaign budget (minimum ₦150,000)" />
                                        <ChecklistItem done={false} label="Create your first campaign" />
                                        <ChecklistItem done={false} label="Go live and track real-time verified views" />
                                    </div>
                                </div>

                                <div className="grid lg:grid-cols-2 gap-4">
                                    <div className="bg-surface border border-app rounded-2xl p-5">
                                        <h3 className="font-heading font-bold text-app text-sm mb-4">How ViewPay Works</h3>
                                        <div className="space-y-4">
                                            {[
                                                { n: "01", title: "Create a Campaign", desc: "Set your budget, niche targeting, and content brief. Minimum ₦150,000." },
                                                { n: "02", title: "Creators Post Content", desc: "Nigerian creators in your target niche submit content and post publicly." },
                                                { n: "03", title: "Pay per Verified View", desc: "You only pay for authenticated, bot-free views — zero waste budget." },
                                            ].map(s => (
                                                <div key={s.n} className="flex gap-3">
                                                    <div className="h-6 w-6 rounded-lg flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5"
                                                        style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>{s.n}</div>
                                                    <div>
                                                        <p className="text-app text-sm font-semibold">{s.title}</p>
                                                        <p className="text-app-3 text-xs">{s.desc}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="bg-surface border border-app rounded-2xl p-5">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-heading font-bold text-app text-sm">Recent Campaigns</h3>
                                            <button onClick={() => setActiveNav("campaigns")} className="text-xs font-semibold flex items-center gap-1 hover:opacity-70 transition-all" style={{ color: "var(--brand-accent)" }}>
                                                View All <ChevronRight className="h-3 w-3" />
                                            </button>
                                        </div>
                                        <EmptyState icon={Megaphone} title="No campaigns yet"
                                            desc="Create your first campaign once your account is approved."
                                            action={approved ? <><Plus className="h-3.5 w-3.5" />Create Campaign</> : null}
                                            onAction={() => setShowNewCampaign(true)} />
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ── Campaigns ── */}
                        {activeNav === "campaigns" && (
                            <motion.div key="campaigns" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="font-heading text-2xl font-bold text-app tracking-tight">Campaigns</h2>
                                        <p className="text-app-2 text-sm mt-0.5">Manage and track all your creator campaigns.</p>
                                    </div>
                                    <button onClick={() => approved && setShowNewCampaign(true)}
                                        disabled={!approved}
                                        className="flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed"
                                        style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>
                                        <Plus className="h-4 w-4" />New Campaign
                                    </button>
                                </div>

                                <InfoBanner>
                                    Analytics show <strong className="text-app">verified views</strong> — bot-filtered counts that may be 8–30% lower than raw platform numbers. You are billed only for verified views.{" "}
                                    <Link to="/resources/verification" className="font-semibold underline underline-offset-2" style={{ color: "var(--brand-accent)" }}>Learn more →</Link>
                                </InfoBanner>

                                <div className="bg-surface border border-app rounded-2xl overflow-hidden">
                                    <div className="flex gap-1 p-4 border-b border-app">
                                        {["All", "Active", "Paused", "Completed"].map(tab => (
                                            <button key={tab} onClick={() => setCampaignTab(tab)}
                                                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${campaignTab === tab ? "" : "text-app-2 hover:text-app hover:bg-app-2"}`}
                                                style={campaignTab === tab ? { background: "var(--brand-accent)", color: "var(--on-accent)" } : {}}>
                                                {tab}
                                            </button>
                                        ))}
                                    </div>
                                    <EmptyState icon={Megaphone}
                                        title={`No ${campaignTab === "All" ? "" : campaignTab.toLowerCase() + " "}campaigns`}
                                        desc={!approved
                                            ? "Campaign creation unlocks once your brand account is approved."
                                            : campaignTab === "Active"
                                                ? "No active campaigns right now. Create a new campaign to get started."
                                                : campaignTab === "Paused"
                                                    ? "Paused campaigns will appear here."
                                                    : campaignTab === "Completed"
                                                        ? "Completed campaigns with final verified view reports will appear here."
                                                        : "Launch your first campaign to start reaching millions of Nigerian viewers."
                                        } />
                                </div>
                            </motion.div>
                        )}

                        {/* ── Analytics ── */}
                        {activeNav === "analytics" && (
                            <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <h2 className="font-heading text-2xl font-bold text-app tracking-tight">Analytics</h2>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                    {[
                                        { label: "Verified Views",      value: "0",   Icon: Eye },
                                        { label: "Verification Rate",   value: "—",   Icon: ShieldCheck },
                                        { label: "Avg. CPM Paid",       value: "—",   Icon: TrendingUp },
                                        { label: "Active Creators",     value: "0",   Icon: Users },
                                    ].map(c => (
                                        <div key={c.label} className="bg-surface border border-app rounded-2xl p-5">
                                            <div className="flex items-center gap-2 mb-2">
                                                <c.Icon className="h-4 w-4 text-app-3" />
                                                <p className="text-app-3 text-xs uppercase tracking-[0.15em] font-bold">{c.label}</p>
                                            </div>
                                            <p className="font-heading text-3xl font-bold text-app">{c.value}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Verified vs raw explainer */}
                                <div className="bg-surface border border-app rounded-2xl p-5">
                                    <h3 className="font-heading font-bold text-app text-sm mb-3 flex items-center gap-2">
                                        <Info className="h-4 w-4" style={{ color: "var(--brand-accent)" }} />
                                        Verified vs Raw Views
                                    </h3>
                                    <p className="text-app-2 text-sm mb-4">
                                        ViewPay's verification layer filters out bot traffic, repeated views from the same device, and views below minimum watch-time thresholds. Verified view counts are typically <strong className="text-app">70–92%</strong> of raw platform counts. You are billed only for verified views — raw counts are shown for reference.
                                    </p>
                                    <div className="grid sm:grid-cols-3 gap-3">
                                        {[
                                            { platform: "TikTok",    min: "≥ 3s watch time" },
                                            { platform: "Instagram", min: "≥ 3s (Reels), ≥ 2s (Stories)" },
                                            { platform: "Facebook",  min: "≥ 3s continuous play" },
                                            { platform: "YouTube",   min: "≥ 30s or full video" },
                                            { platform: "X/Twitter", min: "≥ 2s at 50% visibility" },
                                        ].map(p => (
                                            <div key={p.platform} className="p-3 rounded-xl border border-app text-xs">
                                                <p className="text-app font-semibold">{p.platform}</p>
                                                <p className="text-app-3 mt-0.5">{p.min}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <Link to="/resources/verification" className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold" style={{ color: "var(--brand-accent)" }}>
                                        Full Verification Methodology <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                </div>

                                {/* Platform split placeholder */}
                                <div className="bg-surface border border-app rounded-2xl p-5">
                                    <h3 className="font-heading font-bold text-app text-sm mb-1">Platform Split</h3>
                                    <EmptyState icon={BarChart2} title="No data yet"
                                        desc="Platform-by-platform view and verification rate breakdown will appear once your first campaign goes live." />
                                </div>

                                <div className="bg-surface border border-app rounded-2xl p-5">
                                    <h3 className="font-heading font-bold text-app text-sm mb-1">Views Over Time</h3>
                                    <EmptyState icon={TrendingUp} title="No data yet"
                                        desc="Analytics will populate once your first campaign goes live." />
                                </div>
                            </motion.div>
                        )}

                        {/* ── Creators ── */}
                        {activeNav === "creators" && (
                            <motion.div key="creators" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <div>
                                    <h2 className="font-heading text-2xl font-bold text-app tracking-tight">Creators</h2>
                                    <p className="text-app-2 text-sm mt-0.5">Creators who participate in your campaigns.</p>
                                </div>
                                <div className="bg-surface border border-app rounded-2xl overflow-hidden">
                                    <div className="flex gap-1 p-4 border-b border-app">
                                        {["All Creators", "Pending Review", "Blocked"].map(tab => (
                                            <button key={tab} onClick={() => setCreatorsTab(tab)}
                                                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${creatorsTab === tab ? "" : "text-app-2 hover:text-app hover:bg-app-2"}`}
                                                style={creatorsTab === tab ? { background: "var(--brand-accent)", color: "var(--on-accent)" } : {}}>
                                                {tab}
                                            </button>
                                        ))}
                                    </div>
                                    <EmptyState icon={Users}
                                        title={creatorsTab === "Blocked" ? "No blocked creators" : "No creators yet"}
                                        desc={
                                            creatorsTab === "Pending Review"
                                                ? "Creators awaiting content review will appear here. You have 48 hours to flag non-compliant content."
                                                : creatorsTab === "Blocked"
                                                    ? "Creators you've blocked from future campaigns will appear here."
                                                    : "Creators who participate in your campaigns will appear here with performance data and approval controls."
                                        }
                                    />
                                </div>

                                <div className="bg-surface border border-app rounded-2xl p-5 space-y-2 text-sm text-app-2">
                                    <p className="text-app font-semibold text-xs uppercase tracking-[0.12em]">Creator compliance</p>
                                    <p>If a creator's content doesn't match your brief or violates ARCON guidelines, you can flag it within <strong className="text-app">48 hours</strong> of posting. Flagged content is reviewed by ViewPay and removed from verified view counts if confirmed non-compliant.</p>
                                    <p>If you believe a creator is using artificial means to inflate views, raise a dispute through your campaign report within 48 hours.{" "}
                                        <Link to="/legal/refund" className="font-semibold underline underline-offset-2" style={{ color: "var(--brand-accent)" }}>
                                            View Refund Policy →
                                        </Link>
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {/* ── Billing ── */}
                        {activeNav === "billing" && (
                            <motion.div key="billing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <h2 className="font-heading text-2xl font-bold text-app tracking-tight">Billing</h2>

                                <div className="grid sm:grid-cols-3 gap-4">
                                    {[
                                        { label: "Total Spent",    value: "₦0",  sub: "Verified views billed",  Icon: Wallet },
                                        { label: "Escrow Balance", value: "₦0",  sub: "Locked for active campaigns", Icon: CreditCard },
                                        { label: "Available",      value: "₦0",  sub: "Refundable balance",     Icon: Banknote },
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

                                {/* Escrow & refund info */}
                                <div className="bg-surface border border-app rounded-2xl p-5 space-y-3">
                                    <h3 className="font-heading font-bold text-app text-sm flex items-center gap-2">
                                        <Info className="h-4 w-4" style={{ color: "var(--brand-accent)" }} />
                                        How Billing Works
                                    </h3>
                                    <div className="space-y-2.5 text-sm">
                                        {[
                                            { title: "Escrow model", desc: "Campaign budgets are locked in escrow upon campaign approval and released progressively as verified views are delivered. You are never charged upfront for views that don't happen." },
                                            { title: "Minimum campaign budget", desc: "₦150,000 per campaign. This ensures meaningful reach and campaign viability." },
                                            { title: "Unused budget return", desc: "Any budget not consumed by the end of a campaign is returned to your account within 5 business days of campaign closure — automatically, no request needed." },
                                            { title: "Platform fee", desc: "ViewPay charges a 15% platform fee on verified views delivered. This covers creator matching, view verification, and fraud prevention." },
                                        ].map(b => (
                                            <div key={b.title} className="p-3.5 rounded-xl border border-app">
                                                <p className="text-app font-semibold text-xs">{b.title}</p>
                                                <p className="text-app-2 text-xs mt-1">{b.desc}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <Link to="/legal/refund" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--brand-accent)" }}>
                                        <FileText className="h-3.5 w-3.5" />Full Refund Policy
                                    </Link>
                                </div>

                                {/* Payment methods */}
                                <div className="bg-surface border border-app rounded-2xl p-5">
                                    <h3 className="font-heading font-bold text-app text-sm mb-3">Payment Methods</h3>
                                    <div className="space-y-2 text-sm text-app-2 mb-4">
                                        <div className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "var(--brand-accent)" }} />Nigerian bank transfer (preferred for large campaigns)</div>
                                        <div className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "var(--brand-accent)" }} />Corporate debit/credit card</div>
                                        <div className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "var(--brand-accent)" }} />Invoice terms for enterprise clients</div>
                                    </div>
                                    <p className="text-app-3 text-xs">Refunds are issued to the original payment method. ViewPay does not issue refunds in cash or crypto.</p>
                                </div>

                                <div className="bg-surface border border-app rounded-2xl p-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-heading font-bold text-app text-sm">Transaction History</h3>
                                        <button onClick={() => approved && setShowNewCampaign(true)}
                                            disabled={!approved}
                                            className="flex items-center gap-1.5 h-9 px-4 rounded-xl text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-40"
                                            style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>
                                            <Plus className="h-3.5 w-3.5" />Add Funds
                                        </button>
                                    </div>
                                    <EmptyState icon={FileText} title="No transactions yet"
                                        desc="Your campaign spend, fund top-ups, and refund records will appear here." />
                                </div>
                            </motion.div>
                        )}

                        {/* ── Settings ── */}
                        {activeNav === "settings" && (
                            <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <h2 className="font-heading text-2xl font-bold text-app tracking-tight">Settings</h2>

                                {/* Brand profile */}
                                <div className="bg-surface border border-app rounded-2xl p-6 space-y-4">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em]">Brand Profile</h3>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {[
                                            { label: "Brand Name",        value: brandName },
                                            { label: "Industry",          value: industry },
                                            { label: "Contact Name",      value: contactName },
                                            { label: "Email",             value: user?.email },
                                            { label: "RC Number (CAC)",   value: user?.rcNumber },
                                            { label: "TIN",               value: user?.tin },
                                            { label: "Website",           value: user?.website },
                                            { label: "Lagos Address",     value: user?.address },
                                            { label: "Status",            value: status === "pending" ? "Under Review" : "Active" },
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
                                        <ToggleRow label="Campaign status updates" sub="Approval, launch, pause, and completion alerts" enabled={notifPrefs.campaigns} onToggle={() => toggleNotif("campaigns")} />
                                        <ToggleRow label="Billing & payments" sub="Charge confirmations, refunds, and budget alerts" enabled={notifPrefs.billing} onToggle={() => toggleNotif("billing")} />
                                        <ToggleRow label="Creator activity" sub="New creator applications and content submissions" enabled={notifPrefs.creators} onToggle={() => toggleNotif("creators")} />
                                        <ToggleRow label="Dispute & refund updates" sub="Status updates on disputes you've raised" enabled={notifPrefs.disputes} onToggle={() => toggleNotif("disputes")} />
                                    </div>
                                </div>

                                {/* Appearance */}
                                <div className="bg-surface border border-app rounded-2xl p-6">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em] mb-4">Appearance</h3>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-app text-sm font-medium">Theme</p>
                                            <p className="text-app-3 text-xs">{isDark ? "Dark mode" : "Light mode — default for brands"}</p>
                                        </div>
                                        <button onClick={toggleTheme}
                                            className="flex items-center gap-2 h-10 px-4 rounded-xl border border-app hover:bg-app-2 transition-all text-sm font-medium text-app">
                                            {isDark ? <><Sun className="h-4 w-4" />Light</> : <><Moon className="h-4 w-4" />Dark</>}
                                        </button>
                                    </div>
                                </div>

                                {/* Resources & Legal */}
                                <div className="bg-surface border border-app rounded-2xl p-6">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em] mb-3">Resources & Legal</h3>
                                    <div className="space-y-1">
                                        {[
                                            { label: "Brand Guide",              to: "/resources/brand-guide",    Icon: BookOpen },
                                            { label: "Verification Methodology", to: "/resources/verification",   Icon: ShieldCheck },
                                            { label: "Terms of Service",         to: "/legal/terms",              Icon: FileText },
                                            { label: "Privacy Policy",           to: "/legal/privacy",            Icon: FileText },
                                            { label: "Refund Policy",            to: "/legal/refund",             Icon: FileText },
                                        ].map(l => (
                                            <Link key={l.label} to={l.to}
                                                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-app-2 transition-all text-sm text-app-2 hover:text-app">
                                                <l.Icon className="h-4 w-4 text-app-3 flex-shrink-0" />
                                                {l.label}
                                                <ArrowUpRight className="h-3 w-3 ml-auto text-app-3" />
                                            </Link>
                                        ))}
                                    </div>
                                </div>

                                {/* Danger */}
                                <div className="bg-surface border border-red-500/20 rounded-2xl p-6">
                                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em] mb-3">Account</h3>
                                    <button onClick={handleLogout}
                                        className="flex items-center gap-2 h-10 px-4 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all text-sm font-medium">
                                        <LogOut className="h-4 w-4" />Log Out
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
