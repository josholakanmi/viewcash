import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard, Users, Building2, Megaphone,
    ShieldAlert, ShieldCheck, Banknote, Scale, Settings,
    Sun, Moon, LogOut, Menu, X, ChevronRight,
    Eye, Clock, CheckCircle2, AlertCircle, AlertTriangle,
    UserCheck, UserX, Flag, Download, RefreshCw,
    FileText, Activity, Search, TrendingUp, Wallet,
    CreditCard, Send, ClipboardList, ArrowUpRight,
    Music, Instagram, Youtube, Twitter, Facebook, Info,
    ChevronDown, Plus, Trash2, Lock, Unlock, Shield,
    FileSearch, DollarSign, Receipt, Key, UserPlus, Edit,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useAdminAuth, ALL_PERMISSIONS, ROLE_TEMPLATES, PERMISSION_GROUPS } from "@/contexts/AdminAuthContext";

// ─────────────────────────────────────────────
// Mock platform data
// ─────────────────────────────────────────────

const MOCK_CREATORS      = [];
const MOCK_BRANDS        = [];
const MOCK_CAMPAIGNS     = [];
const MOCK_DISPUTES      = [];
const MOCK_PAYOUTS       = [];
const MOCK_FRAUD_FLAGS   = [];
const MOCK_NDPA_REQUESTS = [];
const MOCK_TRANSACTIONS  = [];

const PLATFORM_ICONS = { tiktok: Music, instagram: Instagram, facebook: Facebook, youtube: Youtube, twitter: Twitter };

// ─────────────────────────────────────────────
// Shared helpers
// ─────────────────────────────────────────────

const STATUS_META = {
    active:         { bg:"color-mix(in srgb,#22c55e 12%,transparent)", color:"#22c55e",  label:"Active" },
    pending:        { bg:"color-mix(in srgb,#f59e0b 12%,transparent)", color:"#f59e0b",  label:"Pending" },
    suspended:      { bg:"color-mix(in srgb,#ef4444 12%,transparent)", color:"#ef4444",  label:"Suspended" },
    inactive:       { bg:"color-mix(in srgb,#94a3b8 12%,transparent)", color:"#94a3b8",  label:"Inactive" },
    completed:      { bg:"color-mix(in srgb,#6366f1 12%,transparent)", color:"#6366f1",  label:"Completed" },
    pending_review: { bg:"color-mix(in srgb,#f59e0b 12%,transparent)", color:"#f59e0b",  label:"Pending Review" },
    open:           { bg:"color-mix(in srgb,#ef4444 12%,transparent)", color:"#ef4444",  label:"Open" },
    acknowledged:   { bg:"color-mix(in srgb,#f59e0b 12%,transparent)", color:"#f59e0b",  label:"Acknowledged" },
    resolved:       { bg:"color-mix(in srgb,#22c55e 12%,transparent)", color:"#22c55e",  label:"Resolved" },
    processed:      { bg:"color-mix(in srgb,#22c55e 12%,transparent)", color:"#22c55e",  label:"Processed" },
    failed:         { bg:"color-mix(in srgb,#ef4444 12%,transparent)", color:"#ef4444",  label:"Failed" },
    confirmed:      { bg:"color-mix(in srgb,#ef4444 12%,transparent)", color:"#ef4444",  label:"Confirmed" },
    under_review:   { bg:"color-mix(in srgb,#f59e0b 12%,transparent)", color:"#f59e0b",  label:"Under Review" },
    settled:        { bg:"color-mix(in srgb,#22c55e 12%,transparent)", color:"#22c55e",  label:"Settled" },
};

function Badge({ status, label }) {
    const s = STATUS_META[status] || { bg:"color-mix(in srgb,#94a3b8 12%,transparent)", color:"#94a3b8", label: status };
    return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] whitespace-nowrap"
            style={{ background: s.bg, color: s.color }}>{label || s.label}</span>
    );
}

function Btn({ children, onClick, variant = "accent", size = "sm", disabled, title }) {
    const sz  = size === "xs" ? "h-7 px-2.5 text-xs" : "h-8 px-3 text-xs";
    const base = `inline-flex items-center gap-1.5 font-semibold rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed ${sz}`;
    const styles = {
        accent:  { style:{ background:"var(--brand-accent)", color:"var(--on-accent)" }, cls:` hover:opacity-80` },
        ghost:   { style:{}, cls:` border border-app text-app-2 hover:text-app hover:bg-surface` },
        danger:  { style:{}, cls:` border border-red-500/30 text-red-500 hover:bg-red-500/10` },
    };
    const { style, cls } = styles[variant] || styles.accent;
    return (
        <button onClick={onClick} disabled={disabled} title={title} className={`${base}${cls}`} style={style}>
            {children}
        </button>
    );
}

function Card({ children, className = "" }) {
    return <div className={`bg-surface border border-app rounded-2xl ${className}`}>{children}</div>;
}

function SectionTitle({ children, sub }) {
    return (
        <div className="mb-6">
            <h2 className="font-heading text-2xl font-bold text-app tracking-tight">{children}</h2>
            {sub && <p className="text-app-2 text-sm mt-0.5">{sub}</p>}
        </div>
    );
}

function KpiTile({ label, value, sub, Icon, color }) {
    return (
        <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
            className="bg-surface border border-app rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <p className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold">{label}</p>
                <div className="h-8 w-8 rounded-xl flex items-center justify-center"
                    style={{ background:`color-mix(in srgb,${color||"var(--brand-accent)"} 12%,transparent)` }}>
                    <Icon className="h-4 w-4" style={{ color: color||"var(--brand-accent)" }} />
                </div>
            </div>
            <div>
                <p className="font-heading text-3xl font-bold text-app tracking-tight">{value}</p>
                {sub && <p className="text-app-3 text-xs mt-0.5">{sub}</p>}
            </div>
        </motion.div>
    );
}

function TH({ cols }) {
    return (
        <thead>
            <tr className="border-b border-app">
                {cols.map(c => (
                    <th key={c} className="pb-3 text-left font-mono text-[9px] uppercase tracking-[0.22em] text-app-3 pr-6 first:pl-5 last:pr-5">{c}</th>
                ))}
            </tr>
        </thead>
    );
}

// ─────────────────────────────────────────────
// Action confirmation modal
// ─────────────────────────────────────────────

const ACTION_CFG = {
    suspend_creator:  { title:"Suspend Creator",    needsReason:true,  confirmLabel:"Suspend",          confirmVariant:"danger" },
    approve_creator:  { title:"Approve Creator",    needsReason:false, confirmLabel:"Approve",          confirmVariant:"accent" },
    reinstate:        { title:"Reinstate Account",  needsReason:true,  confirmLabel:"Reinstate",        confirmVariant:"accent" },
    suspend_brand:    { title:"Suspend Brand",      needsReason:true,  confirmLabel:"Suspend",          confirmVariant:"danger" },
    approve_brand:    { title:"Approve Brand",      needsReason:false, confirmLabel:"Approve",          confirmVariant:"accent" },
    approve_campaign: { title:"Approve Campaign",   needsReason:false, confirmLabel:"Approve & Launch", confirmVariant:"accent" },
    reject_campaign:  { title:"Reject Campaign",    needsReason:true,  confirmLabel:"Reject",           confirmVariant:"danger" },
    pause_campaign:   { title:"Pause Campaign",     needsReason:true,  confirmLabel:"Pause",            confirmVariant:"ghost"  },
    process_payout:   { title:"Process Payout",     needsReason:false, confirmLabel:"Process",          confirmVariant:"accent" },
    retry_payout:     { title:"Retry Failed Payout",needsReason:false, confirmLabel:"Retry",            confirmVariant:"accent" },
    flag_fraud:       { title:"Confirm Fraud",      needsReason:false, confirmLabel:"Confirm & Suspend",confirmVariant:"danger" },
    dismiss_flag:     { title:"Dismiss Flag",       needsReason:false, confirmLabel:"Dismiss",          confirmVariant:"ghost"  },
    uphold_dispute:   { title:"Uphold Dispute",     needsReason:false, confirmLabel:"Uphold & Queue Payment", confirmVariant:"accent" },
    reject_dispute:   { title:"Reject Dispute",     needsReason:true,  confirmLabel:"Reject",           confirmVariant:"danger" },
    issue_refund:     { title:"Issue Cash Refund",  needsReason:true,  confirmLabel:"Issue Refund",     confirmVariant:"accent" },
    issue_credit:     { title:"Issue Campaign Credit",needsReason:true,confirmLabel:"Issue Credit",     confirmVariant:"accent" },
};

function ActionModal({ action, onClose, onConfirm }) {
    const [reason, setReason] = useState("");
    const cfg = ACTION_CFG[action?.type] || {};
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background:"var(--ui-overlay-bg)", backdropFilter:"blur(12px)" }}>
            <motion.div initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }}
                className="w-full max-w-md rounded-3xl border border-app p-6" style={{ background:"var(--ui-card-bg)" }}>
                <div className="flex items-start justify-between gap-3 mb-4">
                    <h3 className="font-heading font-bold text-app text-base">{cfg.title}</h3>
                    <button onClick={onClose} className="text-app-3 hover:text-app"><X className="h-4 w-4" /></button>
                </div>
                <p className="text-app-2 text-sm mb-4 leading-relaxed">
                    Action: <strong className="text-app">{action?.type?.replace(/_/g," ")}</strong> on <strong className="text-app">{action?.target?.name || action?.target?.id || action?.target?.creator}</strong>
                </p>
                {cfg.needsReason && (
                    <div className="mb-4">
                        <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">Reason / Notes</label>
                        <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3}
                            placeholder="Required — will be logged in audit trail…"
                            className="w-full rounded-xl border border-app text-app text-sm bg-surface placeholder-app-3 outline-none focus:border-accent-app px-3 py-2.5 resize-none" />
                    </div>
                )}
                <div className="flex items-center justify-end gap-2">
                    <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
                    <Btn variant={cfg.confirmVariant || "accent"}
                        onClick={() => { onConfirm(action, reason); onClose(); }}
                        disabled={cfg.needsReason && !reason.trim()}>
                        {cfg.confirmLabel}
                    </Btn>
                </div>
            </motion.div>
        </div>
    );
}

// ─────────────────────────────────────────────
// Admin account form modal
// ─────────────────────────────────────────────

function AdminFormModal({ existing, onClose, onSave }) {
    const [name,    setName]    = useState(existing?.name     || "");
    const [email,   setEmail]   = useState(existing?.email    || "");
    const [password,setPassword]= useState("");
    const [role,    setRole]    = useState(existing?.role     || "Operations");
    const [custom,  setCustom]  = useState(existing?.permissions || []);
    const [showPw,  setShowPw]  = useState(false);
    const isEdit = Boolean(existing);

    const togglePerm = p => setCustom(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
    const setGroupAll = (perms, val) => {
        if (val) setCustom(prev => [...new Set([...prev, ...perms])]);
        else     setCustom(prev => prev.filter(p => !perms.includes(p)));
    };

    const handleRoleChange = r => {
        setRole(r);
        if (r !== "Custom") setCustom(ROLE_TEMPLATES[r] || []);
    };

    const canSave = name && email && (isEdit || password) && (role !== "Custom" || custom.length > 0);

    const handleSave = () => {
        onSave({ name, email, password: password || existing?.password, role, customPermissions: role === "Custom" ? custom : undefined });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background:"var(--ui-overlay-bg)", backdropFilter:"blur(12px)" }}>
            <motion.div initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }}
                className="w-full max-w-2xl rounded-3xl border border-app overflow-y-auto max-h-[92vh]" style={{ background:"var(--ui-card-bg)" }}>

                <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-app">
                    <div>
                        <h3 className="font-heading font-bold text-app text-lg">{isEdit ? "Edit Admin Account" : "Create Admin Account"}</h3>
                        <p className="text-app-3 text-xs mt-0.5">Permissions are applied immediately after saving.</p>
                    </div>
                    <button onClick={onClose} className="text-app-3 hover:text-app"><X className="h-5 w-5" /></button>
                </div>

                <div className="px-6 py-5 space-y-5">
                    {/* Basic info */}
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">Full Name</label>
                            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Compliance Lead"
                                className="w-full h-10 rounded-xl border border-app bg-surface text-app text-sm placeholder-app-3 outline-none focus:border-accent-app px-3" />
                        </div>
                        <div>
                            <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">Email Address</label>
                            <input value={email} onChange={e => setEmail(e.target.value)} type="email"
                                placeholder="name@viewpayafrica.com" disabled={isEdit}
                                className="w-full h-10 rounded-xl border border-app bg-surface text-app text-sm placeholder-app-3 outline-none focus:border-accent-app px-3 disabled:opacity-50" />
                        </div>
                        <div>
                            <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">{isEdit ? "New Password (leave blank to keep)" : "Initial Password"}</label>
                            <div className="relative">
                                <input value={password} onChange={e => setPassword(e.target.value)}
                                    type={showPw ? "text" : "password"} placeholder={isEdit ? "Leave blank to keep current" : "Set initial password"}
                                    className="w-full h-10 rounded-xl border border-app bg-surface text-app text-sm placeholder-app-3 outline-none focus:border-accent-app pl-3 pr-9" />
                                <button type="button" onClick={() => setShowPw(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-app-3 hover:text-app">
                                    <Key className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">Role Template</label>
                            <select value={role} onChange={e => handleRoleChange(e.target.value)}
                                className="w-full h-10 rounded-xl border border-app bg-surface text-app text-sm outline-none focus:border-accent-app px-3">
                                {Object.keys(ROLE_TEMPLATES).map(r => <option key={r}>{r}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Permission grid — shown always so admin can see what the role grants */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold">
                                {role === "Custom" ? "Custom Permissions" : `Permissions granted by "${role}" role`}
                            </p>
                            {role === "Custom" && (
                                <div className="flex gap-2">
                                    <button onClick={() => setCustom(ALL_PERMISSIONS)} className="text-[10px] font-semibold" style={{ color:"var(--brand-accent)" }}>Select All</button>
                                    <button onClick={() => setCustom([])} className="text-[10px] font-semibold text-app-3">Clear All</button>
                                </div>
                            )}
                        </div>
                        <div className="space-y-4">
                            {PERMISSION_GROUPS.map(group => {
                                const effectivePerms = role === "Custom" ? custom : (ROLE_TEMPLATES[role] || []);
                                const groupGranted   = group.perms.filter(p => effectivePerms.includes(p)).length;
                                const allGranted     = groupGranted === group.perms.length;
                                return (
                                    <div key={group.label} className="rounded-xl border border-app p-3 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <p className="text-app text-xs font-semibold">{group.label}</p>
                                            {role === "Custom" ? (
                                                <button onClick={() => setGroupAll(group.perms, !allGranted)}
                                                    className="text-[10px] font-semibold" style={{ color:"var(--brand-accent)" }}>
                                                    {allGranted ? "Remove all" : "Grant all"}
                                                </button>
                                            ) : (
                                                <span className="text-[10px] text-app-3">{groupGranted}/{group.perms.length} granted</span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {group.perms.map(p => {
                                                const granted = role === "Custom" ? custom.includes(p) : (ROLE_TEMPLATES[role]||[]).includes(p);
                                                return (
                                                    <button key={p} onClick={() => role === "Custom" && togglePerm(p)}
                                                        disabled={role !== "Custom"}
                                                        className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-medium border transition-all disabled:cursor-default"
                                                        style={granted
                                                            ? { background:"color-mix(in srgb,var(--brand-accent) 12%,transparent)", borderColor:"color-mix(in srgb,var(--brand-accent) 30%,transparent)", color:"var(--brand-accent)" }
                                                            : {}}>
                                                        {p}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="px-6 pb-6 pt-4 flex items-center justify-end gap-3 border-t border-app">
                    <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
                    <Btn disabled={!canSave} onClick={handleSave}>
                        <UserPlus className="h-3.5 w-3.5" />{isEdit ? "Update Account" : "Create Account"}
                    </Btn>
                </div>
            </motion.div>
        </div>
    );
}

// ─────────────────────────────────────────────
// Section: Overview
// ─────────────────────────────────────────────
function OverviewSection({ onNav, creators, brands }) {
    const pendingC = creators.filter(c => c.status === "pending").length;
    const pendingB = brands.filter(b => b.status === "pending").length;
    const openD    = MOCK_DISPUTES.filter(d => d.status === "open").length;
    const pendingP = MOCK_PAYOUTS.filter(p => p.status === "pending");
    const fraudOpen = MOCK_FRAUD_FLAGS.filter(f => f.status === "under_review").length;
    const revenue   = MOCK_TRANSACTIONS.filter(t => t.type === "campaign_charge" && t.status === "settled").reduce((s,t) => s+t.fee, 0);

    return (
        <div className="space-y-6">
            <SectionTitle sub="Real-time platform health and pending actions.">Overview</SectionTitle>
            {(pendingC + pendingB + openD + fraudOpen) > 0 && (
                <div className="space-y-2">
                    {pendingC > 0 && <AlertRow icon={Clock} color="#f59e0b" label={`${pendingC} creator account${pendingC!==1?"s":""} awaiting review`} onClick={() => onNav("creators")} />}
                    {pendingB > 0 && <AlertRow icon={Clock} color="#f59e0b" label={`${pendingB} brand account${pendingB!==1?"s":""} awaiting review`}   onClick={() => onNav("brands")} />}
                    {openD > 0    && <AlertRow icon={AlertCircle} color="#ef4444" label={`${openD} open dispute${openD!==1?"s":""} — 2-business-day acknowledgement SLA`} onClick={() => onNav("disputes")} />}
                    {fraudOpen > 0 && <AlertRow icon={ShieldAlert} color="#ef4444" label={`${fraudOpen} fraud flag${fraudOpen!==1?"s":""} under review`} onClick={() => onNav("fraud")} />}
                </div>
            )}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiTile label="Total Creators"   value={creators.length}  sub={`${creators.filter(c=>c.status==="active").length} active`} Icon={Users} />
                <KpiTile label="Total Brands"     value={brands.length}    sub={`${brands.filter(b=>b.status==="active").length} active`}   Icon={Building2} />
                <KpiTile label="Active Campaigns" value={MOCK_CAMPAIGNS.filter(c=>c.status==="active").length} sub="Live now" Icon={Megaphone} />
                <KpiTile label="Platform Revenue" value={`₦${revenue.toLocaleString()}`} sub="15% fee — settled" Icon={DollarSign} />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiTile label="Payout Queue"   value={`₦${pendingP.reduce((s,p)=>s+p.amount,0).toLocaleString()}`} sub={`${pendingP.length} pending`} Icon={Banknote} color="#22c55e" />
                <KpiTile label="Open Disputes"  value={openD}        sub="Require action"     Icon={Scale}       color="#ef4444" />
                <KpiTile label="Fraud Flags"    value={MOCK_FRAUD_FLAGS.length} sub={`${fraudOpen} under review`} Icon={ShieldAlert} color="#ef4444" />
                <KpiTile label="NDPA Requests"  value={MOCK_NDPA_REQUESTS.filter(r=>r.status==="pending").length} sub="Pending" Icon={FileSearch} color="#6366f1" />
            </div>
            <div className="grid lg:grid-cols-2 gap-4">
                <Card className="p-5">
                    <h3 className="font-heading font-bold text-app text-sm mb-3">Recent Audit Log</h3>
                    <p className="text-app-3 text-xs py-4 text-center">No audit entries yet.</p>
                    <button onClick={() => onNav("compliance")} className="mt-3 text-xs font-semibold flex items-center gap-1" style={{ color:"var(--brand-accent)" }}>
                        Full audit log <ChevronRight className="h-3 w-3" />
                    </button>
                </Card>
                <Card className="p-5">
                    <h3 className="font-heading font-bold text-app text-sm mb-3">Verification Rates</h3>
                    {MOCK_CAMPAIGNS.filter(c => c.raw_views > 0).map(c => {
                        const rate = Math.round(c.verified_views / c.raw_views * 100);
                        return (
                            <div key={c.id} className="mb-3">
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-app truncate max-w-[180px]">{c.brand}</span>
                                    <span className="text-app-3">{rate}%</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-surface overflow-hidden">
                                    <div className="h-full rounded-full" style={{ width:`${rate}%`, background:"var(--brand-accent)" }} />
                                </div>
                            </div>
                        );
                    })}
                </Card>
            </div>
        </div>
    );
}

function AlertRow({ icon: Icon, color, label, onClick }) {
    return (
        <button onClick={onClick} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border text-left transition-all hover:opacity-80"
            style={{ background:`color-mix(in srgb,${color} 6%,transparent)`, borderColor:`color-mix(in srgb,${color} 25%,transparent)` }}>
            <Icon className="h-4 w-4 flex-shrink-0" style={{ color }} />
            <p className="text-sm text-app flex-1">{label}</p>
            <ChevronRight className="h-4 w-4 text-app-3" />
        </button>
    );
}

// ─────────────────────────────────────────────
// Section: Creators
// ─────────────────────────────────────────────
function CreatorsSection({ onAction, creators }) {
    const { can } = useAdminAuth();
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [expanded, setExpanded] = useState(null);

    const filtered = useMemo(() => creators.filter(c =>
        (filter === "all" || c.status === filter) &&
        (c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()))
    ), [creators, search, filter]);

    return (
        <div className="space-y-5">
            <SectionTitle sub="Approve, suspend, and manage all creator accounts.">Creator Accounts</SectionTitle>
            <Card className="overflow-hidden">
                <div className="flex items-center gap-3 p-4 border-b border-app flex-wrap">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                        <Search className="h-4 w-4 text-app-3" />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or email…"
                            className="flex-1 bg-transparent text-sm text-app placeholder-app-3 outline-none" />
                    </div>
                    <div className="flex gap-1 flex-wrap">
                        {["all","pending","active","suspended"].map(f => (
                            <button key={f} onClick={() => setFilter(f)}
                                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${filter===f?"":"text-app-2 hover:text-app hover:bg-surface"}`}
                                style={filter===f?{background:"var(--brand-accent)",color:"var(--on-accent)"}:{}}>{f}</button>
                        ))}
                    </div>
                    {can("creators.export") && <Btn variant="ghost" size="xs"><Download className="h-3 w-3" />Export CSV</Btn>}
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <TH cols={["Creator","Niche / State","Platforms","Status","Campaigns","Earnings","Actions"]} />
                        <tbody className="divide-y divide-app">
                            {filtered.map(c => (
                                <>
                                    <tr key={c.id} className="hover:bg-surface/60 transition-colors">
                                        <td className="py-3 pl-5 pr-6">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0" style={{ background:"var(--brand-primary)", color:"#fff" }}>
                                                    {c.name.charAt(0)}
                                                </div>
                                                <div><p className="text-app text-sm font-semibold">{c.name}</p><p className="text-app-3 text-[10px]">{c.email}</p></div>
                                            </div>
                                        </td>
                                        <td className="py-3 pr-6"><p className="text-app text-xs font-medium">{c.niche}</p><p className="text-app-3 text-[10px]">{c.state}</p></td>
                                        <td className="py-3 pr-6">
                                            <div className="flex items-center gap-1.5">
                                                {Object.keys(c.socials).map(k => { const Icon=PLATFORM_ICONS[k]; return Icon ? <Icon key={k} className="h-3.5 w-3.5 text-app-3" /> : null; })}
                                            </div>
                                        </td>
                                        <td className="py-3 pr-6"><Badge status={c.status} /></td>
                                        <td className="py-3 pr-6 text-app text-sm">{c.campaigns}</td>
                                        <td className="py-3 pr-6 text-app text-sm">₦{c.earnings.toLocaleString()}</td>
                                        <td className="py-3 pr-5">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                {c.status==="pending"   && can("creators.approve")  && <Btn size="xs" onClick={() => onAction({type:"approve_creator",target:c})}><UserCheck className="h-3 w-3" />Approve</Btn>}
                                                {c.status==="active"    && can("creators.suspend")  && <Btn size="xs" variant="danger" onClick={() => onAction({type:"suspend_creator",target:c})}><UserX className="h-3 w-3" />Suspend</Btn>}
                                                {c.status==="suspended" && can("creators.suspend")  && <Btn size="xs" variant="ghost" onClick={() => onAction({type:"reinstate",target:c})}><Unlock className="h-3 w-3" />Reinstate</Btn>}
                                                <Btn size="xs" variant="ghost" onClick={() => setExpanded(expanded===c.id?null:c.id)}>
                                                    <ChevronDown className={`h-3 w-3 transition-transform ${expanded===c.id?"rotate-180":""}`} />
                                                </Btn>
                                            </div>
                                        </td>
                                    </tr>
                                    {expanded===c.id && (
                                        <tr key={`${c.id}-det`}>
                                            <td colSpan={7} className="pb-4 px-5">
                                                <div className="rounded-2xl border border-app p-4 bg-surface space-y-3">
                                                    <div className="grid sm:grid-cols-3 gap-4 text-xs">
                                                        <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Phone</p><p className="text-app">{c.phone}</p></div>
                                                        <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">NIN/BVN Hash</p><p className="text-app font-mono">{c.nin_hash}</p></div>
                                                        <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Age Verified</p><p className="text-app">{c.age_verified?"Yes (15+)":"No"}</p></div>
                                                        <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Bank</p><p className="text-app">{c.bank} — {c.account}</p></div>
                                                        <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Joined</p><p className="text-app">{c.joined}</p></div>
                                                        {c.suspend_reason && <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Suspend Reason</p><p className="text-red-400 text-xs">{c.suspend_reason}</p></div>}
                                                    </div>
                                                    <div className="flex flex-wrap gap-2 pt-1">
                                                        <Btn size="xs" variant="ghost"><Send className="h-3 w-3" />Notify</Btn>
                                                        {can("creators.export") && <Btn size="xs" variant="ghost"><Download className="h-3 w-3" />Export Data (NDPA)</Btn>}
                                                        <Btn size="xs" variant="ghost"><Receipt className="h-3 w-3" />Payout History</Btn>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

// ─────────────────────────────────────────────
// Section: Brands
// ─────────────────────────────────────────────
function BrandsSection({ onAction, brands }) {
    const { can } = useAdminAuth();
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [expanded, setExpanded] = useState(null);

    const filtered = useMemo(() => brands.filter(b =>
        (filter==="all" || b.status===filter) &&
        (b.name.toLowerCase().includes(search.toLowerCase()) || b.email.toLowerCase().includes(search.toLowerCase()))
    ), [brands, search, filter]);

    return (
        <div className="space-y-5">
            <SectionTitle sub="Approve, suspend, and manage all brand accounts.">Brand Accounts</SectionTitle>
            <Card className="overflow-hidden">
                <div className="flex items-center gap-3 p-4 border-b border-app flex-wrap">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                        <Search className="h-4 w-4 text-app-3" />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search brand or email…"
                            className="flex-1 bg-transparent text-sm text-app placeholder-app-3 outline-none" />
                    </div>
                    <div className="flex gap-1">
                        {["all","pending","active","suspended"].map(f => (
                            <button key={f} onClick={() => setFilter(f)}
                                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${filter===f?"":"text-app-2 hover:text-app hover:bg-surface"}`}
                                style={filter===f?{background:"var(--brand-accent)",color:"var(--on-accent)"}:{}}>{f}</button>
                        ))}
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <TH cols={["Brand","Industry","Contact","RC / TIN","Status","Spend","Actions"]} />
                        <tbody className="divide-y divide-app">
                            {filtered.map(b => (
                                <>
                                    <tr key={b.id} className="hover:bg-surface/60 transition-colors">
                                        <td className="py-3 pl-5 pr-6">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-8 w-8 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0" style={{ background:"var(--brand-primary)", color:"#fff" }}>{b.name.charAt(0)}</div>
                                                <div><p className="text-app text-sm font-semibold">{b.name}</p><p className="text-app-3 text-[10px]">{b.email}</p></div>
                                            </div>
                                        </td>
                                        <td className="py-3 pr-6 text-app text-xs">{b.industry}</td>
                                        <td className="py-3 pr-6 text-app text-xs">{b.contact}</td>
                                        <td className="py-3 pr-6"><p className="text-app text-[10px] font-mono">{b.rc}</p><p className="text-app-3 text-[10px] font-mono">{b.tin}</p></td>
                                        <td className="py-3 pr-6"><Badge status={b.status} /></td>
                                        <td className="py-3 pr-6 text-app text-sm">₦{b.total_spend.toLocaleString()}</td>
                                        <td className="py-3 pr-5">
                                            <div className="flex items-center gap-1.5">
                                                {b.status==="pending"   && can("brands.approve")  && <Btn size="xs" onClick={() => onAction({type:"approve_brand",target:b})}><UserCheck className="h-3 w-3" />Approve</Btn>}
                                                {b.status==="active"    && can("brands.suspend")  && <Btn size="xs" variant="danger" onClick={() => onAction({type:"suspend_brand",target:b})}><Lock className="h-3 w-3" />Suspend</Btn>}
                                                {b.status==="suspended" && can("brands.suspend")  && <Btn size="xs" variant="ghost" onClick={() => onAction({type:"reinstate",target:b})}><Unlock className="h-3 w-3" />Reinstate</Btn>}
                                                <Btn size="xs" variant="ghost" onClick={() => setExpanded(expanded===b.id?null:b.id)}>
                                                    <ChevronDown className={`h-3 w-3 transition-transform ${expanded===b.id?"rotate-180":""}`} />
                                                </Btn>
                                            </div>
                                        </td>
                                    </tr>
                                    {expanded===b.id && (
                                        <tr key={`${b.id}-det`}>
                                            <td colSpan={7} className="pb-4 px-5">
                                                <div className="rounded-2xl border border-app p-4 bg-surface space-y-3">
                                                    <div className="grid sm:grid-cols-3 gap-3 text-xs">
                                                        <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Joined</p><p className="text-app">{b.joined}</p></div>
                                                        <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Campaigns</p><p className="text-app">{b.campaigns}</p></div>
                                                    </div>
                                                    <div className="flex flex-wrap gap-2 pt-1">
                                                        <Btn size="xs" variant="ghost"><Send className="h-3 w-3" />Notify</Btn>
                                                        {can("billing.refund") && <Btn size="xs" variant="ghost" onClick={() => onAction({type:"issue_refund",target:b})}><Banknote className="h-3 w-3" />Issue Refund</Btn>}
                                                        {can("billing.credit") && <Btn size="xs" variant="ghost" onClick={() => onAction({type:"issue_credit",target:b})}><CreditCard className="h-3 w-3" />Issue Credit</Btn>}
                                                        <Btn size="xs" variant="ghost"><Download className="h-3 w-3" />Transactions</Btn>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

// ─────────────────────────────────────────────
// Section: Campaigns
// ─────────────────────────────────────────────
function CampaignsSection({ onAction }) {
    const { can } = useAdminAuth();
    const [filter, setFilter] = useState("all");
    const [expanded, setExpanded] = useState(null);
    const filtered = MOCK_CAMPAIGNS.filter(c => filter==="all" || c.status===filter);

    return (
        <div className="space-y-5">
            <SectionTitle sub="Review campaign briefs, manage live campaigns, enforce ARCON compliance.">Campaign Management</SectionTitle>
            <Card className="overflow-hidden">
                <div className="flex gap-1 p-4 border-b border-app flex-wrap">
                    {["all","pending_review","active","paused","completed"].map(f => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${filter===f?"":"text-app-2 hover:text-app hover:bg-surface"}`}
                            style={filter===f?{background:"var(--brand-accent)",color:"var(--on-accent)"}:{}}>
                            {f==="pending_review"?"Pending Review":f.charAt(0).toUpperCase()+f.slice(1)}
                        </button>
                    ))}
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <TH cols={["Brand","Brief","Budget","CPM","Verified Views","Status","Actions"]} />
                        <tbody className="divide-y divide-app">
                            {filtered.map(c => {
                                const rate = c.raw_views>0 ? Math.round(c.verified_views/c.raw_views*100) : null;
                                return (
                                    <>
                                        <tr key={c.id} className="hover:bg-surface/60 transition-colors">
                                            <td className="py-3 pl-5 pr-6"><p className="text-app text-sm font-semibold">{c.brand}</p><p className="text-app-3 text-[10px]">{c.id}</p></td>
                                            <td className="py-3 pr-6 max-w-[200px]"><p className="text-app-2 text-xs line-clamp-2">{c.brief}</p></td>
                                            <td className="py-3 pr-6 text-app text-xs">₦{c.budget.toLocaleString()}</td>
                                            <td className="py-3 pr-6 text-app text-xs">₦{c.cpm.toLocaleString()}</td>
                                            <td className="py-3 pr-6"><p className="text-app text-sm font-semibold">{c.verified_views.toLocaleString()}</p>{rate!==null&&<p className="text-app-3 text-[10px]">{rate}% rate</p>}</td>
                                            <td className="py-3 pr-6"><Badge status={c.status} /></td>
                                            <td className="py-3 pr-5">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    {c.status==="pending_review" && can("campaigns.approve") && (
                                                        <>
                                                            <Btn size="xs" onClick={() => onAction({type:"approve_campaign",target:{...c,name:c.id}})}><CheckCircle2 className="h-3 w-3" />Approve</Btn>
                                                            <Btn size="xs" variant="danger" onClick={() => onAction({type:"reject_campaign",target:{...c,name:c.id}})}><X className="h-3 w-3" />Reject</Btn>
                                                        </>
                                                    )}
                                                    {c.status==="active" && can("campaigns.pause") && (
                                                        <Btn size="xs" variant="ghost" onClick={() => onAction({type:"pause_campaign",target:{...c,name:c.id}})}><AlertTriangle className="h-3 w-3" />Pause</Btn>
                                                    )}
                                                    <Btn size="xs" variant="ghost" onClick={() => setExpanded(expanded===c.id?null:c.id)}>
                                                        <ChevronDown className={`h-3 w-3 transition-transform ${expanded===c.id?"rotate-180":""}`} />
                                                    </Btn>
                                                </div>
                                            </td>
                                        </tr>
                                        {expanded===c.id && (
                                            <tr key={`${c.id}-det`}>
                                                <td colSpan={7} className="pb-4 px-5">
                                                    <div className="rounded-2xl border border-app p-4 bg-surface space-y-3">
                                                        <div className="grid sm:grid-cols-4 gap-3 text-xs">
                                                            <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Platforms</p>
                                                                <div className="flex gap-1.5">{c.platforms.map(p=>{const I=PLATFORM_ICONS[p];return I?<I key={p} className="h-3.5 w-3.5 text-app-2"/>:null;})}</div></div>
                                                            <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Niches</p><p className="text-app">{c.niches.join(", ")}</p></div>
                                                            <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">ARCON</p><p className="text-app">{c.arcon_compliant===null?"Not reviewed":c.arcon_compliant?"Compliant":"Non-compliant"}</p></div>
                                                            <div><p className="text-app-3 uppercase tracking-[0.15em] font-bold mb-1">Creators</p><p className="text-app">{c.creators}</p></div>
                                                        </div>
                                                        <div className="flex flex-wrap gap-2">
                                                            <Btn size="xs" variant="ghost"><Flag className="h-3 w-3" />Flag ARCON Issue</Btn>
                                                            <Btn size="xs" variant="ghost"><Download className="h-3 w-3" />Campaign Report</Btn>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

// ─────────────────────────────────────────────
// Section: Fraud
// ─────────────────────────────────────────────
function FraudSection({ onAction }) {
    const { can } = useAdminAuth();
    return (
        <div className="space-y-6">
            <SectionTitle sub="View inflation signals, bot detection, and fraud confirmation.">Verification & Fraud</SectionTitle>
            <Card className="overflow-hidden">
                <div className="px-5 py-4 border-b border-app">
                    <h3 className="font-heading font-bold text-app text-sm">Fraud Flags</h3>
                    <p className="text-app-3 text-xs mt-0.5">Confirm to suspend creator and reverse billing automatically.</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <TH cols={["Creator","Signal","Campaign","Confidence","Status","Actions"]} />
                        <tbody className="divide-y divide-app">
                            {MOCK_FRAUD_FLAGS.map(f => (
                                <tr key={f.id} className="hover:bg-surface/60 transition-colors">
                                    <td className="py-3 pl-5 pr-6 text-app text-sm font-semibold">{f.creator}</td>
                                    <td className="py-3 pr-6 max-w-[260px]"><p className="text-app-2 text-xs">{f.signal}</p></td>
                                    <td className="py-3 pr-6 text-app-2 text-xs">{f.campaign}</td>
                                    <td className="py-3 pr-6"><span className="text-sm font-bold" style={{ color:f.confidence>=80?"#ef4444":"#f59e0b" }}>{f.confidence}%</span></td>
                                    <td className="py-3 pr-6"><Badge status={f.status} /></td>
                                    <td className="py-3 pr-5">
                                        {f.status==="under_review" ? (
                                            <div className="flex gap-1.5">
                                                {can("fraud.confirm") && <Btn size="xs" variant="danger" onClick={() => onAction({type:"flag_fraud",target:f})}><ShieldAlert className="h-3 w-3" />Confirm</Btn>}
                                                {can("fraud.confirm") && <Btn size="xs" variant="ghost"  onClick={() => onAction({type:"dismiss_flag",target:f})}>Dismiss</Btn>}
                                                {!can("fraud.confirm") && <span className="text-[10px] text-app-3">View only</span>}
                                            </div>
                                        ) : <p className="text-app-3 text-xs">{f.action}</p>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
            <div className="grid sm:grid-cols-3 gap-4">
                {[["TikTok","84%","≥ 3s watch-time"],["Instagram","79%","Reels ≥ 3s, Stories ≥ 2s"],["YouTube","91%","≥ 30s or full video"]].map(([p,r,d]) => (
                    <Card key={p} className="p-5">
                        <p className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold mb-1">{p} verification rate</p>
                        <p className="font-heading text-3xl font-bold text-app mb-0.5">{r}</p>
                        <p className="text-app-3 text-xs">{d}</p>
                    </Card>
                ))}
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────
// Section: Payouts
// ─────────────────────────────────────────────
function PayoutsSection({ onAction }) {
    const { can } = useAdminAuth();
    const [filter, setFilter] = useState("all");
    const filtered = MOCK_PAYOUTS.filter(p => filter==="all" || p.status===filter);
    const pendingTotal = MOCK_PAYOUTS.filter(p=>p.status==="pending").reduce((s,p)=>s+p.amount,0);

    return (
        <div className="space-y-5">
            <SectionTitle sub="Process creator payouts. SLA: within 48 hours of campaign cycle closure.">Payout Queue</SectionTitle>
            <div className="grid sm:grid-cols-3 gap-4">
                <KpiTile label="Pending Total"   value={`₦${pendingTotal.toLocaleString()}`} sub={`${MOCK_PAYOUTS.filter(p=>p.status==="pending").length} due`} Icon={Clock} color="#f59e0b" />
                <KpiTile label="Failed Payouts"  value={MOCK_PAYOUTS.filter(p=>p.status==="failed").length}    sub="Require retry"   Icon={AlertCircle} color="#ef4444" />
                <KpiTile label="Processed"       value={MOCK_PAYOUTS.filter(p=>p.status==="processed").length} sub="Settled"         Icon={CheckCircle2} color="#22c55e" />
            </div>
            <Card className="overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-app gap-3 flex-wrap">
                    <div className="flex gap-1">
                        {["all","pending","processed","failed"].map(f => (
                            <button key={f} onClick={() => setFilter(f)}
                                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${filter===f?"":"text-app-2 hover:text-app hover:bg-surface"}`}
                                style={filter===f?{background:"var(--brand-accent)",color:"var(--on-accent)"}:{}}>{f}</button>
                        ))}
                    </div>
                    {can("payouts.process") && (
                        <Btn disabled={!MOCK_PAYOUTS.some(p=>p.status==="pending")}>
                            <CheckCircle2 className="h-3.5 w-3.5" />Process All Pending
                        </Btn>
                    )}
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <TH cols={["Creator","Bank / Account","Amount","Campaign","Due","Status","Actions"]} />
                        <tbody className="divide-y divide-app">
                            {filtered.map(p => (
                                <tr key={p.id} className="hover:bg-surface/60 transition-colors">
                                    <td className="py-3 pl-5 pr-6 text-app text-sm font-semibold">{p.creator}</td>
                                    <td className="py-3 pr-6"><p className="text-app text-xs">{p.bank}</p><p className="text-app-3 text-[10px] font-mono">{p.account}</p></td>
                                    <td className="py-3 pr-6 text-app text-sm font-bold">₦{p.amount.toLocaleString()}</td>
                                    <td className="py-3 pr-6 text-app-2 text-xs max-w-[150px] truncate">{p.campaign}</td>
                                    <td className="py-3 pr-6 text-app-2 text-xs">{p.due}</td>
                                    <td className="py-3 pr-6"><div className="space-y-0.5"><Badge status={p.status} />{p.fail_reason&&<p className="text-red-400 text-[10px]">{p.fail_reason}</p>}</div></td>
                                    <td className="py-3 pr-5">
                                        {p.status==="pending"   && (can("payouts.process") ? <Btn size="xs" onClick={() => onAction({type:"process_payout",target:p})}><Banknote className="h-3 w-3" />Process</Btn> : <span className="text-[10px] text-app-3">No permission</span>)}
                                        {p.status==="failed"    && (can("payouts.process") ? <Btn size="xs" variant="ghost" onClick={() => onAction({type:"retry_payout",target:p})}><RefreshCw className="h-3 w-3" />Retry</Btn> : <span className="text-[10px] text-app-3">No permission</span>)}
                                        {p.status==="processed" && <span className="text-[10px] text-app-3">Sent {p.processed}</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

// ─────────────────────────────────────────────
// Section: Billing
// ─────────────────────────────────────────────
function BillingSection({ onAction }) {
    const { can } = useAdminAuth();
    const revenue   = MOCK_TRANSACTIONS.filter(t=>t.type==="campaign_charge"&&t.status==="settled").reduce((s,t)=>s+t.fee,0);
    const billed    = MOCK_TRANSACTIONS.filter(t=>t.type==="campaign_charge"&&t.status==="settled").reduce((s,t)=>s+t.amount,0);
    const refunds   = MOCK_TRANSACTIONS.filter(t=>t.type==="refund").reduce((s,t)=>s+t.amount,0);

    return (
        <div className="space-y-5">
            <SectionTitle sub="Transaction ledger, escrow management, refunds, and platform revenue.">Billing & Finance</SectionTitle>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <KpiTile label="Billed (Brands)"   value={`₦${billed.toLocaleString()}`}   sub="Verified views"  Icon={Receipt} />
                <KpiTile label="Platform Revenue"   value={`₦${revenue.toLocaleString()}`}  sub="15% fee"         Icon={DollarSign} />
                <KpiTile label="Total Refunds"      value={`₦${refunds.toLocaleString()}`}  sub="Cash refunds"    Icon={ArrowUpRight} color="#f59e0b" />
                <KpiTile label="Escrow Held"        value="₦426,500"                         sub="Active campaigns" Icon={Wallet} />
            </div>
            <Card className="overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-app">
                    <h3 className="font-heading font-bold text-app text-sm">Transaction Ledger</h3>
                    <Btn variant="ghost" size="xs"><Download className="h-3 w-3" />Export CSV</Btn>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <TH cols={["Date","Type","Party","Campaign","Amount","Fee","Status"]} />
                        <tbody className="divide-y divide-app">
                            {MOCK_TRANSACTIONS.map(t => (
                                <tr key={t.id} className="hover:bg-surface/60 transition-colors">
                                    <td className="py-3 pl-5 pr-6 text-app-3 text-xs">{t.date}</td>
                                    <td className="py-3 pr-6">
                                        <span className="text-[10px] font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded-md"
                                            style={{ background:t.type==="refund"?"color-mix(in srgb,#f59e0b 12%,transparent)":t.type==="payout"?"color-mix(in srgb,#22c55e 12%,transparent)":"color-mix(in srgb,var(--brand-accent) 12%,transparent)", color:t.type==="refund"?"#f59e0b":t.type==="payout"?"#22c55e":"var(--brand-accent)" }}>
                                            {t.type.replace("_"," ")}
                                        </span>
                                    </td>
                                    <td className="py-3 pr-6 text-app text-xs font-medium">{t.party}</td>
                                    <td className="py-3 pr-6 text-app-2 text-xs truncate max-w-[160px]">{t.campaign}</td>
                                    <td className="py-3 pr-6 text-app text-sm font-bold">₦{t.amount.toLocaleString()}</td>
                                    <td className="py-3 pr-6 text-app-3 text-xs">{t.fee>0?`₦${t.fee.toLocaleString()}`:"—"}</td>
                                    <td className="py-3 pr-5"><Badge status={t.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
            <div className="grid sm:grid-cols-2 gap-4">
                <Card className="p-5 space-y-3">
                    <h3 className="font-heading font-bold text-app text-sm">Refund Controls</h3>
                    <p className="text-app-3 text-xs">Cash refunds to original payment method (5 business days) or campaign credits (platform malfunction only).</p>
                    {can("billing.refund") ? <Btn variant="ghost" onClick={() => onAction({type:"issue_refund",target:{name:"Select brand…"}})}><Banknote className="h-3.5 w-3.5" />Issue Cash Refund</Btn> : <p className="text-app-3 text-xs">Finance role required for refunds.</p>}
                    {can("billing.credit") ? <Btn variant="ghost" onClick={() => onAction({type:"issue_credit",target:{name:"Select brand…"}})}><CreditCard className="h-3.5 w-3.5" />Issue Campaign Credit</Btn> : null}
                </Card>
                <Card className="p-5 space-y-3">
                    <h3 className="font-heading font-bold text-app text-sm">Escrow Management</h3>
                    <p className="text-app-3 text-xs">Unused budget returned automatically within 5 business days of campaign closure.</p>
                    {MOCK_CAMPAIGNS.filter(c=>c.status==="active").map(c => (
                        <div key={c.id} className="flex items-center justify-between text-xs py-1.5 border-b border-app last:border-0">
                            <span className="text-app">{c.brand}</span>
                            <div className="flex items-center gap-2">
                                <span className="text-app-2">₦{(c.budget-Math.round(c.verified_views/1000*c.cpm)).toLocaleString()} remaining</span>
                                {can("billing.refund") && <Btn size="xs" variant="ghost">Release Unused</Btn>}
                            </div>
                        </div>
                    ))}
                </Card>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────
// Section: Disputes
// ─────────────────────────────────────────────
function DisputesSection({ onAction }) {
    const { can } = useAdminAuth();
    const [filter, setFilter] = useState("all");
    const filtered = MOCK_DISPUTES.filter(d => filter==="all" || d.status===filter);

    return (
        <div className="space-y-5">
            <SectionTitle sub="Creator payment disputes (7-day window) and brand refund requests. Acknowledge within 2 business days, finding within 7.">Disputes</SectionTitle>
            <div className="grid sm:grid-cols-3 gap-4">
                <KpiTile label="Open"         value={MOCK_DISPUTES.filter(d=>d.status==="open").length}         sub="Require acknowledgement" Icon={AlertCircle} color="#ef4444" />
                <KpiTile label="Acknowledged" value={MOCK_DISPUTES.filter(d=>d.status==="acknowledged").length} sub="Finding due"              Icon={Clock}       color="#f59e0b" />
                <KpiTile label="Resolved"     value={MOCK_DISPUTES.filter(d=>d.status==="resolved").length}     sub="Closed"                  Icon={CheckCircle2} color="#22c55e" />
            </div>
            <Card className="overflow-hidden">
                <div className="flex gap-1 p-4 border-b border-app">
                    {["all","open","acknowledged","resolved"].map(f => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${filter===f?"":"text-app-2 hover:text-app hover:bg-surface"}`}
                            style={filter===f?{background:"var(--brand-accent)",color:"var(--on-accent)"}:{}}>{f}</button>
                    ))}
                </div>
                <div className="divide-y divide-app">
                    {filtered.map(d => (
                        <div key={d.id} className="p-5 space-y-3 hover:bg-surface/40 transition-colors">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <Badge status={d.status} />
                                        <span className="text-[10px] font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded-md"
                                            style={{ background:d.type==="brand_refund"?"color-mix(in srgb,#6366f1 12%,transparent)":"color-mix(in srgb,#22c55e 12%,transparent)", color:d.type==="brand_refund"?"#6366f1":"#22c55e" }}>
                                            {d.type==="brand_refund"?"Brand Refund":"Creator Payment"}
                                        </span>
                                        <span className="text-app-3 text-[10px]">#{d.id} · {d.opened} · {d.days_open} days open</span>
                                    </div>
                                    <p className="text-app text-sm font-semibold">{d.party}</p>
                                    <p className="text-app-3 text-xs">{d.campaign} · ₦{d.amount.toLocaleString()}</p>
                                    <p className="text-app-2 text-xs mt-2">{d.reason}</p>
                                    {d.outcome && <p className="text-xs mt-1 font-semibold" style={{ color:d.outcome==="upheld"?"#22c55e":"#ef4444" }}>Outcome: {d.outcome} · Resolved {d.resolved}</p>}
                                </div>
                                {d.status!=="resolved" && (
                                    <div className="flex flex-col gap-1.5 flex-shrink-0">
                                        {d.status==="open" && <Btn size="xs"><Send className="h-3 w-3" />Acknowledge</Btn>}
                                        {can("disputes.resolve") && (
                                            <>
                                                <Btn size="xs" onClick={() => onAction({type:"uphold_dispute",target:d})}><CheckCircle2 className="h-3 w-3" />Uphold</Btn>
                                                <Btn size="xs" variant="danger" onClick={() => onAction({type:"reject_dispute",target:d})}><X className="h-3 w-3" />Reject</Btn>
                                            </>
                                        )}
                                        {!can("disputes.resolve") && d.status!=="open" && <span className="text-[10px] text-app-3">View only</span>}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
}

// ─────────────────────────────────────────────
// Section: Compliance
// ─────────────────────────────────────────────
function ComplianceSection() {
    const { can } = useAdminAuth();
    return (
        <div className="space-y-6">
            <SectionTitle sub="NDPA 2023 data requests, ARCON compliance log, and full audit trail.">Compliance & Legal</SectionTitle>
            <Card className="overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-app">
                    <div><h3 className="font-heading font-bold text-app text-sm">NDPA Data Requests</h3><p className="text-app-3 text-xs mt-0.5">Respond within 30 days. Breach notification to NDPC within 72 hours.</p></div>
                    <Badge status="pending" label={`${MOCK_NDPA_REQUESTS.filter(r=>r.status==="pending").length} Pending`} />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <TH cols={["User","Type","Submitted","Due","Notes","Status","Actions"]} />
                        <tbody className="divide-y divide-app">
                            {MOCK_NDPA_REQUESTS.map(r => (
                                <tr key={r.id} className="hover:bg-surface/60 transition-colors">
                                    <td className="py-3 pl-5 pr-6"><p className="text-app text-sm font-semibold">{r.user}</p><p className="text-app-3 text-[10px]">{r.email}</p></td>
                                    <td className="py-3 pr-6"><span className="text-[10px] font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded-md capitalize" style={{ background:"color-mix(in srgb,#6366f1 12%,transparent)", color:"#6366f1" }}>{r.type}</span></td>
                                    <td className="py-3 pr-6 text-app-2 text-xs">{r.submitted}</td>
                                    <td className="py-3 pr-6 text-app-2 text-xs">{r.due}</td>
                                    <td className="py-3 pr-6 text-app-2 text-xs max-w-[150px]">{r.notes}</td>
                                    <td className="py-3 pr-6"><Badge status={r.status} /></td>
                                    <td className="py-3 pr-5">
                                        {r.status==="pending" && can("compliance.ndpa") ? (
                                            <div className="flex gap-1.5">
                                                {r.type==="access"      && <Btn size="xs"><Download className="h-3 w-3" />Export & Send</Btn>}
                                                {r.type==="erasure"     && <Btn size="xs" variant="danger"><Trash2 className="h-3 w-3" />Delete Data</Btn>}
                                                {r.type==="portability" && <Btn size="xs"><Download className="h-3 w-3" />Export JSON</Btn>}
                                            </div>
                                        ) : r.status==="pending" ? (
                                            <span className="text-[10px] text-app-3">Compliance role required</span>
                                        ) : (
                                            <span className="text-[10px] text-app-3">Completed</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
            <Card className="overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-app">
                    <div><h3 className="font-heading font-bold text-app text-sm">Admin Audit Log</h3><p className="text-app-3 text-xs mt-0.5">All access to personal data is logged per NDPA 2023 §6.</p></div>
                    <Btn variant="ghost" size="xs"><Download className="h-3 w-3" />Export</Btn>
                </div>
                <div className="px-5 py-8 text-center text-app-3 text-sm">
                    No audit entries yet. Actions taken by admins will appear here.
                </div>
            </Card>
        </div>
    );
}

// ─────────────────────────────────────────────
// Section: Settings (includes Admin Management)
// ─────────────────────────────────────────────
function SettingsSection() {
    const { can, admins, currentAdmin, createAdmin, updateAdmin, setAdminStatus, resetAdminPassword } = useAdminAuth();
    const [config, setConfig] = useState({ minBudget:"150000", platformFee:"15", payoutWindow:"48", disputeWindow:"7", viewRetention:"1", minCreatorAge:"15" });
    const [adminForm, setAdminForm] = useState(null); // null | { mode:"create"|"edit", existing?:admin }
    const [pwReset, setPwReset] = useState(null);     // null | adminId
    const [newPw, setNewPw] = useState("");

    const handleSaveAdmin = (data) => {
        if (adminForm?.mode === "edit") {
            updateAdmin(adminForm.existing.id, data);
        } else {
            createAdmin(data);
        }
    };

    return (
        <div className="space-y-6">
            <SectionTitle sub="Platform configuration and admin account management.">Settings</SectionTitle>

            {/* Platform parameters */}
            {can("settings.config") && (
                <Card className="p-6 space-y-5">
                    <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em]">Platform Parameters</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {[
                            {k:"minBudget",    label:"Minimum Campaign Budget (₦)", suffix:"₦"},
                            {k:"platformFee",  label:"Platform Fee (%)",             suffix:"%"},
                            {k:"payoutWindow", label:"Creator Payout Window (hrs)",  suffix:"hrs"},
                            {k:"disputeWindow",label:"Dispute Filing Window (days)", suffix:"days"},
                            {k:"viewRetention",label:"View Data Retention (years)",  suffix:"yrs"},
                            {k:"minCreatorAge",label:"Minimum Creator Age",          suffix:"yrs"},
                        ].map(f => (
                            <div key={f.k}>
                                <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1">{f.label}</label>
                                <div className="flex items-center gap-2">
                                    <input value={config[f.k]} onChange={e => setConfig(c=>({...c,[f.k]:e.target.value}))} type="number"
                                        className="flex-1 h-9 rounded-xl border border-app text-app text-sm bg-surface outline-none focus:border-accent-app px-3" />
                                    <span className="text-app-3 text-xs">{f.suffix}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Btn><CheckCircle2 className="h-3.5 w-3.5" />Save Configuration</Btn>
                </Card>
            )}

            {/* Admin Account Management — Super Admin only */}
            {can("settings.admins") && (
                <Card className="overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-app">
                        <div>
                            <h3 className="font-heading font-bold text-app text-sm">Admin Accounts</h3>
                            <p className="text-app-3 text-xs mt-0.5">Create accounts and assign role-based permissions. Only Super Admin can manage admins.</p>
                        </div>
                        <Btn onClick={() => setAdminForm({ mode:"create" })}>
                            <UserPlus className="h-3.5 w-3.5" />New Admin
                        </Btn>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <TH cols={["Admin","Role","Permissions","Created By","Last Login","Status","Actions"]} />
                            <tbody className="divide-y divide-app">
                                {admins.map(a => (
                                    <tr key={a.id} className="hover:bg-surface/60 transition-colors">
                                        <td className="py-3 pl-5 pr-6">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0" style={{ background:"var(--brand-primary)", color:"#fff" }}>{a.name.charAt(0)}</div>
                                                <div><p className="text-app text-sm font-semibold">{a.name}</p><p className="text-app-3 text-[10px]">{a.email}</p></div>
                                            </div>
                                        </td>
                                        <td className="py-3 pr-6">
                                            <span className="text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 rounded-full" style={{ background:"color-mix(in srgb,var(--brand-accent) 12%,transparent)", color:"var(--brand-accent)" }}>{a.role}</span>
                                        </td>
                                        <td className="py-3 pr-6 text-app-3 text-xs">{a.permissions.length} permissions</td>
                                        <td className="py-3 pr-6 text-app-2 text-xs">{a.createdBy || "System"}</td>
                                        <td className="py-3 pr-6 text-app-3 text-xs">{a.lastLogin}</td>
                                        <td className="py-3 pr-6"><Badge status={a.status} /></td>
                                        <td className="py-3 pr-5">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                {a.id !== currentAdmin?.id && (
                                                    <>
                                                        <Btn size="xs" variant="ghost" onClick={() => setAdminForm({ mode:"edit", existing:a })}><Edit className="h-3 w-3" />Edit</Btn>
                                                        <Btn size="xs" variant="ghost" onClick={() => { setPwReset(a.id); setNewPw(""); }}><Key className="h-3 w-3" />Reset Pw</Btn>
                                                        {a.status==="active"   && <Btn size="xs" variant="danger" onClick={() => setAdminStatus(a.id,"inactive")}><Lock className="h-3 w-3" />Deactivate</Btn>}
                                                        {a.status==="inactive" && <Btn size="xs" variant="ghost"  onClick={() => setAdminStatus(a.id,"active")}><Unlock className="h-3 w-3" />Reactivate</Btn>}
                                                    </>
                                                )}
                                                {a.id === currentAdmin?.id && <span className="text-[10px] text-app-3 italic">You</span>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Password reset inline panel */}
                    {pwReset && (
                        <div className="px-5 py-4 border-t border-app flex items-center gap-3 flex-wrap bg-surface/40">
                            <p className="text-app text-sm font-medium">Reset password for <strong>{admins.find(a=>a.id===pwReset)?.name}</strong>:</p>
                            <input value={newPw} onChange={e => setNewPw(e.target.value)} type="password" placeholder="New password"
                                className="h-9 rounded-xl border border-app bg-surface text-app text-sm px-3 outline-none focus:border-accent-app" />
                            <Btn disabled={!newPw} onClick={() => { resetAdminPassword(pwReset, newPw); setPwReset(null); }}><Key className="h-3.5 w-3.5" />Set Password</Btn>
                            <Btn variant="ghost" onClick={() => setPwReset(null)}>Cancel</Btn>
                        </div>
                    )}
                </Card>
            )}

            {/* Policy references */}
            <Card className="p-5">
                <h3 className="font-heading font-semibold text-app text-sm uppercase tracking-[0.12em] mb-3">Policy References</h3>
                <div className="grid sm:grid-cols-2 gap-2 text-xs text-app-2">
                    {[
                        [Clock,        "Creator payout: 48hrs after campaign cycle (ToS §5)"],
                        [DollarSign,   "Platform fee: 15% on verified views (ToS §5, §6)"],
                        [Wallet,       "Min campaign budget: ₦150,000 (Brand Guide)"],
                        [Scale,        "Dispute window: 7 calendar days (Refund Policy §3)"],
                        [AlertCircle,  "Acknowledge dispute within 2 business days (Refund Policy §3)"],
                        [ArrowUpRight, "Unused budget returned in 5 business days (Refund Policy §2)"],
                        [FileSearch,   "NIN/BVN retention: 6yrs; transactions: 7yrs (Privacy Policy §5)"],
                        [ShieldAlert,  "Breach notification to NDPC within 72hrs (Privacy Policy §6)"],
                        [ClipboardList,"NDPA data request response within 30 days (Privacy Policy §7)"],
                        [Users,        "Min creator age: 15; under-18 needs parental consent (Privacy §9)"],
                    ].map(([Icon, text], i) => (
                        <div key={i} className="flex items-start gap-2">
                            <Icon className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-app-3" />
                            <span>{text}</span>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Modals */}
            <AnimatePresence>
                {adminForm && (
                    <AdminFormModal
                        existing={adminForm.existing}
                        onClose={() => setAdminForm(null)}
                        onSave={handleSaveAdmin}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

// ─────────────────────────────────────────────
// Nav config
// ─────────────────────────────────────────────

const NAV_DEF = [
    { id:"overview",   label:"Overview",            Icon:LayoutDashboard, perm:"overview" },
    { id:"creators",   label:"Creators",            Icon:Users,           perm:"creators" },
    { id:"brands",     label:"Brands",              Icon:Building2,       perm:"brands" },
    { id:"campaigns",  label:"Campaigns",           Icon:Megaphone,       perm:"campaigns" },
    { id:"fraud",      label:"Verification & Fraud",Icon:ShieldAlert,     perm:"fraud" },
    { id:"payouts",    label:"Payouts",             Icon:Banknote,        perm:"payouts" },
    { id:"billing",    label:"Billing & Finance",   Icon:CreditCard,      perm:"billing" },
    { id:"disputes",   label:"Disputes",            Icon:Scale,           perm:"disputes" },
    { id:"compliance", label:"Compliance / NDPA",   Icon:FileSearch,      perm:"compliance" },
    { id:"settings",   label:"Settings",            Icon:Settings,        perm:"settings" },
];

const STATIC_NAV_ALERT_COUNTS = {
    disputes:   MOCK_DISPUTES.filter(d => d.status === "open").length,
    fraud:      MOCK_FRAUD_FLAGS.filter(f => f.status === "under_review").length,
    payouts:    MOCK_PAYOUTS.filter(p => p.status === "pending").length,
    compliance: MOCK_NDPA_REQUESTS.filter(r => r.status === "pending").length,
};

// ─────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────

const API = "http://localhost:8000";

export default function AdminDashboard() {
    const { toggleTheme, isDark } = useTheme();
    const { currentAdmin, can, logout } = useAdminAuth();
    const navigate = useNavigate();

    const [activeNav,   setActiveNav]   = useState("overview");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [actionModal, setActionModal] = useState(null);
    const [creators,    setCreators]    = useState([]);
    const [brands,      setBrands]      = useState([]);

    // Auth guard
    useEffect(() => {
        if (!currentAdmin) navigate("/admin/login", { replace: true });
    }, [currentAdmin, navigate]);

    // Fetch live creators + brands
    const fetchData = () => {
        if (!currentAdmin?.email) return;
        const headers = { "X-Admin-Email": currentAdmin.email };
        Promise.all([
            fetch(`${API}/api/admin/creators`, { headers }).then(r => r.ok ? r.json() : { creators: [] }),
            fetch(`${API}/api/admin/brands`,   { headers }).then(r => r.ok ? r.json() : { brands: [] }),
        ]).then(([c, b]) => {
            setCreators(c.creators || []);
            setBrands(b.brands || []);
        }).catch(() => {});
    };

    useEffect(() => { fetchData(); }, [currentAdmin]);  // eslint-disable-line react-hooks/exhaustive-deps

    // Filter nav to only sections the admin can access
    const allowedNav = NAV_DEF.filter(n => can(n.perm));

    // If activeNav is no longer accessible, reset to first allowed
    useEffect(() => {
        if (!allowedNav.find(n => n.id === activeNav) && allowedNav.length > 0) {
            setActiveNav(allowedNav[0].id);
        }
    }, [allowedNav, activeNav]);

    const navAlertCounts = {
        ...STATIC_NAV_ALERT_COUNTS,
        creators: creators.filter(c => c.status === "pending").length,
        brands:   brands.filter(b => b.status === "pending").length,
    };

    const handleLogout = () => { logout(); navigate("/admin/login"); };

    const handleConfirm = async (action, reason) => {
        const { type, target } = action;
        const headers = { "Content-Type": "application/json", "X-Admin-Email": currentAdmin.email };

        if (type === "approve_creator") {
            await fetch(`${API}/api/admin/creators/${target.id}/status`, {
                method: "PATCH", headers, body: JSON.stringify({ status: "active", reason: null }),
            });
            fetchData();
        } else if (type === "suspend_creator") {
            await fetch(`${API}/api/admin/creators/${target.id}/status`, {
                method: "PATCH", headers, body: JSON.stringify({ status: "suspended", reason: reason || null }),
            });
            fetchData();
        } else if (type === "approve_brand") {
            await fetch(`${API}/api/admin/brands/${target.id}/status`, {
                method: "PATCH", headers, body: JSON.stringify({ status: "active", reason: null }),
            });
            fetchData();
        } else if (type === "suspend_brand") {
            await fetch(`${API}/api/admin/brands/${target.id}/status`, {
                method: "PATCH", headers, body: JSON.stringify({ status: "suspended", reason: reason || null }),
            });
            fetchData();
        } else if (type === "reinstate") {
            const isCreator = creators.find(c => c.id === target.id);
            const url = isCreator
                ? `${API}/api/admin/creators/${target.id}/status`
                : `${API}/api/admin/brands/${target.id}/status`;
            await fetch(url, {
                method: "PATCH", headers, body: JSON.stringify({ status: "active", reason: null }),
            });
            fetchData();
        }
    };

    if (!currentAdmin) return null;

    const Sidebar = ({ mobile }) => (
        <aside className={`${mobile ? "fixed inset-0 z-40 flex" : "hidden lg:flex flex-col w-64 fixed top-0 left-0 h-full z-30"}`}>
            {mobile && <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />}
            <div className={`${mobile ? "relative z-10 w-64 h-full flex flex-col" : "flex flex-col h-full w-full"} bg-app-2 border-r border-app`}>

                <div className="flex items-center justify-between px-5 py-5 border-b border-app">
                    <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg flex items-center justify-center font-black text-[11px]"
                            style={{ background:"var(--brand-accent)", color:"var(--on-accent)" }}>VP</div>
                        <div>
                            <p className="font-heading font-bold text-app text-sm tracking-tight">ViewPay Africa</p>
                            <p className="text-[9px] uppercase tracking-[0.2em] text-app-3 font-bold">Admin Console</p>
                        </div>
                    </div>
                    {mobile && <button onClick={() => setSidebarOpen(false)} className="text-app-3 hover:text-app"><X className="h-5 w-5" /></button>}
                </div>

                {/* Logged-in admin chip */}
                <div className="px-4 py-3 border-b border-app">
                    <div className="flex items-center gap-2 px-2 py-1.5 rounded-xl" style={{ background:"color-mix(in srgb,var(--brand-accent) 8%,transparent)" }}>
                        <Shield className="h-3.5 w-3.5 flex-shrink-0" style={{ color:"var(--brand-accent)" }} />
                        <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.1em]" style={{ color:"var(--brand-accent)" }}>{currentAdmin.role}</p>
                            <p className="text-app-3 text-[10px] truncate">{currentAdmin.name}</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
                    {allowedNav.map(({ id, label, Icon }) => {
                        const active = activeNav === id;
                        const badge  = navAlertCounts[id];
                        return (
                            <button key={id} onClick={() => { setActiveNav(id); setSidebarOpen(false); }}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${active?"":"text-app-2 hover:text-app hover:bg-surface"}`}
                                style={active?{background:"var(--brand-accent)",color:"var(--on-accent)"}:{}}>
                                <Icon className="h-4 w-4 flex-shrink-0" />
                                <span className="flex-1 text-left">{label}</span>
                                {badge > 0 && !active && (
                                    <span className="min-w-[18px] px-1 h-4 rounded-full text-[9px] font-bold flex items-center justify-center" style={{ background:"#ef4444", color:"#fff" }}>{badge}</span>
                                )}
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
                    <Link to="/" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-app-2 hover:text-app hover:bg-surface transition-all">
                        <ArrowUpRight className="h-4 w-4" />View Site
                    </Link>
                    <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-app-2 hover:text-red-500 hover:bg-red-500/10 transition-all">
                        <LogOut className="h-4 w-4" />Sign Out
                    </button>
                </div>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen bg-app text-app">
            <Sidebar />
            <AnimatePresence>{sidebarOpen && <Sidebar mobile />}</AnimatePresence>
            <AnimatePresence>
                {actionModal && <ActionModal action={actionModal} onClose={() => setActionModal(null)} onConfirm={handleConfirm} />}
            </AnimatePresence>

            <div className="lg:ml-64 flex flex-col min-h-screen">
                <header className="sticky top-0 z-20 bg-app border-b border-app flex items-center justify-between px-5 h-16 gap-4">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-app-2 hover:text-app transition-colors">
                            <Menu className="h-5 w-5" />
                        </button>
                        <div>
                            <p className="font-heading font-bold text-app text-base leading-tight">{allowedNav.find(n=>n.id===activeNav)?.label}</p>
                            <p className="text-app-3 text-[10px] uppercase tracking-wider hidden sm:block">Admin Console</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={toggleTheme} className="h-9 w-9 rounded-xl border border-app flex items-center justify-center text-app-2 hover:text-app hover:bg-surface transition-all">
                            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </button>
                        <div className="h-9 px-3 rounded-xl border border-app flex items-center gap-2 text-xs font-medium text-app">
                            <Shield className="h-3.5 w-3.5" style={{ color:"var(--brand-accent)" }} />
                            <span className="hidden sm:inline">{currentAdmin.email}</span>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-5 lg:p-8 max-w-6xl">
                    <AnimatePresence mode="wait">
                        <motion.div key={activeNav} initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
                            {activeNav==="overview"   && <OverviewSection   onNav={setActiveNav} creators={creators} brands={brands} />}
                            {activeNav==="creators"   && <CreatorsSection   onAction={setActionModal} creators={creators} />}
                            {activeNav==="brands"     && <BrandsSection     onAction={setActionModal} brands={brands} />}
                            {activeNav==="campaigns"  && <CampaignsSection  onAction={setActionModal} />}
                            {activeNav==="fraud"      && <FraudSection      onAction={setActionModal} />}
                            {activeNav==="payouts"    && <PayoutsSection    onAction={setActionModal} />}
                            {activeNav==="billing"    && <BillingSection    onAction={setActionModal} />}
                            {activeNav==="disputes"   && <DisputesSection   onAction={setActionModal} />}
                            {activeNav==="compliance" && <ComplianceSection />}
                            {activeNav==="settings"   && <SettingsSection   />}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
}
