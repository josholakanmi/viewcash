import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Eye, EyeOff, AlertCircle, CheckCircle2, Lock } from "lucide-react";

const API = "http://localhost:8000";

const FIELD = "w-full h-11 rounded-xl border border-app bg-surface text-app text-sm placeholder-app-3 outline-none focus:border-accent-app px-3 transition-all";
const LABEL = "text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1.5";

function PasswordInput({ value, onChange, placeholder, autoComplete }) {
    const [show, setShow] = useState(false);
    return (
        <div className="relative">
            <input
                type={show ? "text" : "password"} value={value} onChange={onChange}
                placeholder={placeholder || "••••••••"} required autoComplete={autoComplete}
                className={`${FIELD} pr-10`}
            />
            <button type="button" onClick={() => setShow(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-app-3 hover:text-app transition-colors">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
        </div>
    );
}

function StrengthBar({ password }) {
    const score = [/.{8,}/, /[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/]
        .filter(r => r.test(password)).length;
    const labels = ["", "Weak", "Fair", "Good", "Strong", "Very strong"];
    const colors = ["", "#ef4444", "#f59e0b", "#eab308", "#22c55e", "#16a34a"];
    if (!password) return null;
    return (
        <div className="mt-2 space-y-1">
            <div className="flex gap-1">
                {[1,2,3,4,5].map(i => (
                    <div key={i} className="h-1 flex-1 rounded-full transition-all"
                        style={{ background: i <= score ? colors[score] : "var(--ui-border)" }} />
                ))}
            </div>
            <p className="text-[10px]" style={{ color: colors[score] }}>{labels[score]}</p>
        </div>
    );
}

export default function AdminSignupPage() {
    const navigate = useNavigate();

    const [setupComplete, setSetupComplete] = useState(null); // null=loading, true=locked, false=open
    const [name,     setName]     = useState("");
    const [email,    setEmail]    = useState("");
    const [password, setPassword] = useState("");
    const [confirm,  setConfirm]  = useState("");
    const [error,    setError]    = useState("");
    const [loading,  setLoading]  = useState(false);
    const [done,     setDone]     = useState(false);

    // Check if setup is already complete
    useEffect(() => {
        const url = `${API}/api/auth/admin/setup-status`;
        console.log("[AdminSignup] checking setup status →", url);
        fetch(url)
            .then(r => r.json())
            .then(d => { console.log("[AdminSignup] setup-status:", d); setSetupComplete(d.setup_complete); })
            .catch(err => { console.error("[AdminSignup] setup-status error:", err); setSetupComplete(false); });
    }, []);

    const handleSubmit = async e => {
        e.preventDefault();
        setError("");
        if (password !== confirm) { setError("Passwords do not match."); return; }
        if (password.length < 8)  { setError("Password must be at least 8 characters."); return; }

        setLoading(true);
        try {
            const url = `${API}/api/auth/admin/setup`;
            console.log("[AdminSignup] POST →", url);
            const res  = await fetch(url, {
                method:  "POST",
                headers: { "Content-Type": "application/json" },
                body:    JSON.stringify({ name, email, password }),
            });
            const data = await res.json().catch(() => ({}));
            console.log("[AdminSignup] response", res.status, data);
            if (!res.ok) {
                setError(data?.detail?.message || `Server error ${res.status}. Please try again.`);
                setLoading(false);
                return;
            }
        } catch (err) {
            console.error("[AdminSignup] fetch error:", err);
            setError(`Cannot reach the server at ${API}. Make sure the backend is running on port 8000.`);
            setLoading(false);
            return;
        }
        setLoading(false);
        setDone(true);
    };

    // Loading state
    if (setupComplete === null) return (
        <div className="min-h-screen bg-app flex items-center justify-center">
            <div className="h-6 w-6 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: "var(--brand-accent)", borderTopColor: "transparent" }} />
        </div>
    );

    // Locked — admin already exists
    if (setupComplete) return (
        <div className="min-h-screen bg-app flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-sm rounded-3xl border border-app p-8 text-center space-y-4"
                style={{ background: "var(--ui-card-bg)" }}>
                <div className="h-14 w-14 rounded-full flex items-center justify-center mx-auto"
                    style={{ background: "color-mix(in srgb, #ef4444 10%, transparent)" }}>
                    <Lock className="h-6 w-6" style={{ color: "#ef4444" }} />
                </div>
                <h2 className="font-heading font-bold text-app text-xl">Setup Locked</h2>
                <p className="text-app-3 text-sm leading-relaxed">
                    An admin account already exists. New admins can only be created from inside the dashboard by a Super Admin.
                </p>
                <Link to="/admin/login"
                    className="block w-full h-11 rounded-xl text-sm font-semibold leading-[44px] hover:opacity-80 transition-opacity"
                    style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>
                    Go to Login
                </Link>
            </motion.div>
        </div>
    );

    // Success screen
    if (done) return (
        <div className="min-h-screen bg-app flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-sm rounded-3xl border border-app p-8 text-center space-y-4"
                style={{ background: "var(--ui-card-bg)" }}>
                <div className="h-14 w-14 rounded-full flex items-center justify-center mx-auto"
                    style={{ background: "color-mix(in srgb, #22c55e 12%, transparent)" }}>
                    <CheckCircle2 className="h-7 w-7" style={{ color: "#22c55e" }} />
                </div>
                <h2 className="font-heading font-bold text-app text-xl">Account Created</h2>
                <p className="text-app-3 text-sm leading-relaxed">
                    Super Admin <strong className="text-app">{name}</strong> has been created. You can now log in and add other admins from the dashboard.
                </p>
                <button onClick={() => navigate("/admin/login")}
                    className="w-full h-11 rounded-xl text-sm font-semibold hover:opacity-80 transition-opacity"
                    style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>
                    Go to Login
                </button>
            </motion.div>
        </div>
    );

    // Signup form
    return (
        <div className="min-h-screen bg-app flex flex-col lg:flex-row">

            {/* Left panel */}
            <div className="hidden lg:flex flex-col justify-between w-80 flex-shrink-0 border-r border-app p-10">
                <div>
                    <div className="flex items-center gap-2 mb-10">
                        <div className="h-8 w-8 rounded-xl flex items-center justify-center font-black text-xs"
                            style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>VP</div>
                        <span className="font-heading font-bold text-app text-sm tracking-tight">ViewPay Africa</span>
                    </div>
                    <p className="font-heading text-3xl font-bold text-app leading-tight tracking-tight mb-3">
                        Admin<br />Setup
                    </p>
                    <p className="text-app-3 text-sm leading-relaxed">
                        Create the first Super Admin account. This page locks permanently once an account exists.
                    </p>
                </div>
                <div className="space-y-3">
                    <p className="text-app-3 text-[10px] uppercase tracking-[0.22em] font-bold">Super Admin has access to</p>
                    {["Creator management","Brand management","Campaign approval","Fraud review","Payout processing","Billing & finance","Compliance / NDPA","Platform settings","Admin management"].map(p => (
                        <div key={p} className="flex items-center gap-2 text-xs text-app-2">
                            <div className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: "var(--brand-accent)" }} />
                            {p}
                        </div>
                    ))}
                </div>
            </div>

            {/* Right panel */}
            <div className="flex-1 flex flex-col items-center justify-center p-6">
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md space-y-5">

                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-2 mb-2">
                        <div className="h-8 w-8 rounded-xl flex items-center justify-center font-black text-xs"
                            style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>VP</div>
                        <div>
                            <p className="font-heading font-bold text-app text-sm">ViewPay Africa</p>
                            <p className="text-[9px] uppercase tracking-[0.2em] text-app-3 font-bold">Admin Console</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border w-fit text-xs font-bold uppercase tracking-[0.12em]"
                        style={{ borderColor: "color-mix(in srgb, var(--brand-accent) 30%, transparent)", color: "var(--brand-accent)", background: "color-mix(in srgb, var(--brand-accent) 6%, transparent)" }}>
                        <Shield className="h-3 w-3" /> First-time Setup
                    </div>

                    <div className="rounded-3xl border border-app p-7 space-y-5" style={{ background: "var(--ui-card-bg)" }}>
                        <div>
                            <h1 className="font-heading font-bold text-app text-xl">Create Super Admin</h1>
                            <p className="text-app-3 text-sm mt-0.5">This is a one-time setup. The page locks after this account is created.</p>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm"
                                style={{ background: "color-mix(in srgb,#ef4444 8%,transparent)", border: "1px solid color-mix(in srgb,#ef4444 25%,transparent)", color:"#ef4444" }}>
                                <AlertCircle className="h-4 w-4 flex-shrink-0" />{error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className={LABEL}>Full Name</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)}
                                    placeholder="e.g. Amara Okonkwo" required autoComplete="name"
                                    className={FIELD} />
                            </div>
                            <div>
                                <label className={LABEL}>Email Address</label>
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                                    placeholder="admin@viewpayafrica.com" required autoComplete="email"
                                    className={FIELD} />
                            </div>
                            <div>
                                <label className={LABEL}>Password</label>
                                <PasswordInput value={password} onChange={e => setPassword(e.target.value)}
                                    placeholder="Min. 8 characters" autoComplete="new-password" />
                                <StrengthBar password={password} />
                            </div>
                            <div>
                                <label className={LABEL}>Confirm Password</label>
                                <PasswordInput value={confirm} onChange={e => setConfirm(e.target.value)}
                                    placeholder="Repeat password" autoComplete="new-password" />
                                {confirm && password !== confirm && (
                                    <p className="text-[10px] mt-1.5" style={{ color: "#ef4444" }}>Passwords do not match.</p>
                                )}
                            </div>

                            <button type="submit"
                                disabled={loading || !name || !email || !password || !confirm || password !== confirm}
                                className="w-full h-11 rounded-xl text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed"
                                style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>
                                {loading ? "Creating account…" : "Create Super Admin"}
                            </button>
                        </form>
                    </div>

                    <p className="text-app-3 text-[10px] text-center">
                        Already have an account?{" "}
                        <Link to="/admin/login" className="underline hover:text-app transition-colors">Sign in</Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
