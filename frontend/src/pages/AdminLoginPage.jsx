import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

export default function AdminLoginPage() {
    const { login, currentAdmin } = useAdminAuth();
    const navigate = useNavigate();

    const [email,    setEmail]    = useState("");
    const [password, setPassword] = useState("");
    const [showPw,   setShowPw]   = useState(false);
    const [error,    setError]    = useState("");
    const [loading,  setLoading]  = useState(false);

    useEffect(() => {
        if (currentAdmin) navigate("/dashboard/admin", { replace: true });
    }, [currentAdmin, navigate]);

    const handleSubmit = async e => {
        e.preventDefault();
        setError("");
        setLoading(true);
        await new Promise(r => setTimeout(r, 350));
        const result = await login(email, password);
        setLoading(false);
        if (!result.success) setError(result.error);
    };

    return (
        <div className="min-h-screen bg-app flex flex-col lg:flex-row">

            {/* Left panel — branding */}
            <div className="hidden lg:flex flex-col justify-between w-80 flex-shrink-0 border-r border-app p-10">
                <div>
                    <div className="flex items-center gap-2 mb-10">
                        <div className="h-8 w-8 rounded-xl flex items-center justify-center font-black text-xs"
                            style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>VP</div>
                        <span className="font-heading font-bold text-app text-sm tracking-tight">ViewPay Africa</span>
                    </div>
                    <p className="font-heading text-3xl font-bold text-app leading-tight tracking-tight mb-3">
                        Admin<br />Console
                    </p>
                    <p className="text-app-3 text-sm leading-relaxed">
                        Restricted access. All actions are logged and audited per NDPA 2023 requirements.
                    </p>
                </div>

                {/* Role summary */}
                <div className="space-y-3">
                    <p className="text-app-3 text-[10px] uppercase tracking-[0.22em] font-bold">Available roles</p>
                    {["Super Admin","Operations","Finance","Fraud Analyst","Compliance Officer","Campaign Manager"].map(r => (
                        <div key={r} className="flex items-center gap-2 text-xs text-app-2">
                            <div className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: "var(--brand-accent)" }} />
                            {r}
                        </div>
                    ))}
                </div>
            </div>

            {/* Right panel — login form */}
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

                    {/* Restricted badge */}
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border w-fit text-xs font-bold uppercase tracking-[0.12em]"
                        style={{ borderColor: "color-mix(in srgb, var(--brand-accent) 30%, transparent)", color: "var(--brand-accent)", background: "color-mix(in srgb, var(--brand-accent) 6%, transparent)" }}>
                        <Shield className="h-3 w-3" />Restricted Access
                    </div>

                    {/* Login card */}
                    <div className="rounded-3xl border border-app p-7 space-y-5" style={{ background: "var(--ui-card-bg)" }}>
                        <div>
                            <h1 className="font-heading font-bold text-app text-xl">Sign in</h1>
                            <p className="text-app-3 text-sm mt-0.5">Authorised personnel only.</p>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm"
                                style={{ background: "color-mix(in srgb, #ef4444 8%, transparent)", border: "1px solid color-mix(in srgb, #ef4444 25%, transparent)", color: "#ef4444" }}>
                                <AlertCircle className="h-4 w-4 flex-shrink-0" />{error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1.5">Admin Email</label>
                                <input
                                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                                    placeholder="you@viewpayafrica.com" required autoComplete="email"
                                    className="w-full h-11 rounded-xl border border-app bg-surface text-app text-sm placeholder-app-3 outline-none focus:border-accent-app px-3 transition-all"
                                />
                            </div>
                            <div>
                                <label className="text-app-3 text-[10px] uppercase tracking-[0.18em] font-bold block mb-1.5">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPw ? "text" : "password"} value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="Enter your password" required autoComplete="current-password"
                                        className="w-full h-11 rounded-xl border border-app bg-surface text-app text-sm placeholder-app-3 outline-none focus:border-accent-app pl-3 pr-10 transition-all"
                                    />
                                    <button type="button" onClick={() => setShowPw(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-app-3 hover:text-app transition-colors">
                                        {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>
                            <button type="submit" disabled={loading || !email || !password}
                                className="w-full h-11 rounded-xl text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed"
                                style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>
                                {loading ? "Signing in…" : "Sign In"}
                            </button>
                        </form>
                    </div>

                    <p className="text-app-3 text-[10px] text-center">
                        All admin actions are logged and audited per NDPA 2023 §6.
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
