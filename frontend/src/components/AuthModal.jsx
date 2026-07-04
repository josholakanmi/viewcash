import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
    X, ArrowLeft, Eye, EyeOff, ArrowRight, Check, AlertCircle,
    User, Mail, Phone, Calendar, MapPin, Building2, ShieldCheck,
    CreditCard, Hash, Globe, Instagram, Youtube, Twitter, Facebook,
    Briefcase, FileText, ChevronDown, Sparkles, Loader2, Wifi, WifiOff,
    Music, AlertTriangle,
} from "lucide-react";
import { useAuthModal } from "@/contexts/AuthContext";
import {
    apiLogin, apiGoogleLogin,
    apiSendVerification, apiVerifyCode,
    apiSendPhoneOtp, apiVerifyPhoneOtp,
    apiCheckEmail, apiCheckPhone,
    apiRegisterCreator, apiRegisterBrand,
    getOAuthUrl,
} from "@/lib/api";

// ─── Duplicate check (hits real API) ──────────────────────────────────────────

async function checkCreatorDuplicates({ email, phone, firstName, lastName, dob }) {
    const [emailOk, phoneOk, identityOk] = await Promise.all([
        apiCheckEmail(email),
        apiCheckPhone(phone),
        apiCheckIdentity(firstName, lastName, dob),
    ]);
    if (!emailOk)    return { field: "email",    message: "An account with this email already exists. Please log in." };
    if (!phoneOk)    return { field: "phone",    message: "An account with this phone number already exists." };
    if (!identityOk) return { field: "identity", message: "Previous account detected — a ViewPay account matching your name and date of birth already exists. Please log in instead." };
    return null;
}

// ─── IP geolocation ───────────────────────────────────────────────────────────

async function fetchIPState() {
    try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch("https://ipwho.is/", { signal: ctrl.signal });
        clearTimeout(tid);
        if (!res.ok) return null;
        const d = await res.json();
        return d.success ? { region: d.region || "", countryCode: d.country_code || "" } : null;
    } catch { return null; }
}

function stateMatchesIP(selected, detected) {
    if (!selected || !detected) return null;
    const s = selected.toLowerCase().replace("fct – abuja", "abuja").replace("fct", "abuja");
    const d = detected.toLowerCase().replace("federal capital territory", "abuja");
    const sWords = s.split(/[\s,–\-]+/).filter(w => w.length > 2);
    const dWords = d.split(/[\s,–\-]+/).filter(w => w.length > 2);
    return sWords.some(w => d.includes(w)) || dWords.some(w => s.includes(w));
}

// ─── Validation ───────────────────────────────────────────────────────────────

function getAge(dob) {
    if (!dob) return 0;
    const today = new Date(), birth = new Date(dob);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
}

function maxDobDate() {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 15);
    return d.toISOString().split("T")[0];
}

function hasSocial(socialConnected) {
    return Object.values(socialConnected).some(Boolean);
}

function validateCreatorStep(step, form, isGoogle = false) {
    const e = {};
    if (step === 0) {
        if (!isGoogle) {
            if (!form.firstName.trim()) e.firstName = "First name is required";
            if (!form.lastName.trim())  e.lastName  = "Last name / surname is required";
            if (!form.email.trim())     e.email     = "Email is required";
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email address";
            if (!form.password)         e.password  = "Password is required";
            else if (form.password.length < 8) e.password = "Password must be at least 8 characters";
            else if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
        }
        if (!form.phone.trim())      e.phone = "Phone number is required";
        else if (form.phone.length < 11) e.phone = "Phone number must be exactly 11 digits";
        if (!form.dob) e.dob = "Date of birth is required";
        else if (getAge(form.dob) < 15) e.dob = "You must be at least 15 years old to join ViewPay";
    }
    if (step === 1) {
        if (!form.state) e.state = "State of residence is required";
        if (form.verifMethod === "bvn") {
            if (!form.bvn)            e.bvn = "BVN is required";
            else if (form.bvn.length < 11) e.bvn = "BVN must be at least 11 digits";
        } else {
            if (!form.nin)             e.nin = "NIN is required";
            else if (form.nin.length !== 11) e.nin = "NIN must be exactly 11 digits";
        }
    }
    if (step === 2) {
        if (!form.bankName)      e.bankName      = "Bank name is required";
        if (!form.accountNumber) e.accountNumber = "Account number is required";
        else if (form.accountNumber.length !== 10) e.accountNumber = "Account number must be exactly 10 digits";
    }
    if (step === 3) {
        if (!form.niche) e.niche = "Please select your primary creator niche";
    }
    return e;
}

// ─── Email template ───────────────────────────────────────────────────────────


// ─── Data ─────────────────────────────────────────────────────────────────────

const NIGERIAN_STATES = [
    "Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue",
    "Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu",
    "FCT – Abuja","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina",
    "Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo",
    "Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara",
];

const NIGERIAN_BANKS = [
    "Access Bank","First Bank of Nigeria","Guaranty Trust Bank (GTBank)",
    "Zenith Bank","United Bank for Africa (UBA)","Fidelity Bank",
    "Union Bank","Sterling Bank","Wema Bank / ALAT","Polaris Bank",
    "FCMB","Stanbic IBTC Bank","Standard Chartered","Keystone Bank",
    "Heritage Bank","Ecobank","ProvidusBank","Kuda Microfinance Bank",
    "OPay","PalmPay","Moniepoint MFB","VFD Microfinance Bank",
];

const CREATOR_NICHES = [
    "Comedy & Skits","Lifestyle & Vlogging","Food & Cooking",
    "Fashion & Beauty","Music & Dance","Tech & Gadgets",
    "Health & Fitness","Business & Finance","Travel & Tourism",
    "Sports & Football","News & Current Affairs","Education & Tutorials",
    "Gaming & Esports","Parenting & Family","Agriculture & Farming",
    "Religion & Faith","Real Estate","Nollywood & Film Reviews",
    "Relationship & Dating","Motivational & Mindset","Cars & Automotive",
    "DIY & Crafts","Beauty & Skincare","Mental Health & Wellness",
];

const BRAND_INDUSTRIES = [
    "FMCG / Consumer Goods","Fintech & Banking","Telecommunications",
    "Fashion & Apparel","Food & Beverage","Healthcare & Pharma",
    "Technology & Startups","Media & Entertainment","Real Estate & Property",
    "E-commerce & Retail","Oil & Gas / Energy","Education & EdTech",
    "Logistics & Transport","Insurance","Hospitality & Tourism",
    "Agriculture & Agritech","Automotive","Beauty & Personal Care",
    "Sports & Recreation","Manufacturing",
];

const COMPANY_SIZES = [
    "1–10 employees","11–50 employees","51–200 employees",
    "201–500 employees","500+ employees",
];

const ID_TYPES = [
    "National Identity Number (NIN)","Bank Verification Number (BVN)",
    "International Passport","Driver's Licence","Voter's Card",
];

const SOCIAL_PLATFORMS = [
    { key: "tiktok",    label: "TikTok",      Icon: Music,     placeholder: "@yourhandle" },
    { key: "instagram", label: "Instagram",  Icon: Instagram, placeholder: "@yourhandle" },
    { key: "facebook",  label: "Facebook",   Icon: Facebook,  placeholder: "facebook.com/yourpage" },
    { key: "youtube",   label: "YouTube",    Icon: Youtube,   placeholder: "@yourchannel" },
    { key: "twitter",   label: "X / Twitter",Icon: Twitter,   placeholder: "@yourhandle" },
];

// ─── Animation variants ───────────────────────────────────────────────────────

const OVERLAY_VARIANTS = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

const CARD_VARIANTS = {
    hidden:  { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1,    y: 0,  transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
    exit:    { opacity: 0, scale: 0.96, y: 10, transition: { duration: 0.2 } },
};

const SLIDE = {
    hidden:  { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0,  transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
    exit:    { opacity: 0, x: -30, transition: { duration: 0.2 } },
};

// ─── Shared UI ────────────────────────────────────────────────────────────────

function FieldWrap({ label, icon: Icon, children, error, optional }) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-[0.18em] font-bold text-app-3 flex items-center gap-1.5">
                {Icon && <Icon className="h-3 w-3" />}
                {label}
                {optional && <span className="normal-case tracking-normal font-normal text-app-3/50 ml-1">(optional)</span>}
            </label>
            {children}
            <AnimatePresence>
                {error && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="text-red-400 text-xs flex items-start gap-1 leading-snug">
                        <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />{error}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    );
}

const INPUT_BASE = "w-full h-11 rounded-xl bg-ui-input border text-app placeholder-app-3 text-sm transition-all outline-none focus:bg-ui-input focus:border-accent focus:ring-accent";
const INPUT_NORMAL = "border-ui";
const INPUT_ERROR  = "border-red-500/60 focus:border-red-400/70";
const INPUT_LOCKED = "border-ui opacity-60 cursor-not-allowed";

function TextInput({ icon: Icon, type = "text", placeholder, value, onChange, error, suffix, locked, inputMode, ...props }) {
    return (
        <div className="relative">
            {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-app-3 pointer-events-none" />}
            <input
                type={type} inputMode={inputMode} placeholder={placeholder}
                value={value} onChange={onChange} readOnly={locked} disabled={locked}
                className={`${INPUT_BASE} ${error ? INPUT_ERROR : locked ? INPUT_LOCKED : INPUT_NORMAL} ${Icon ? "pl-10" : "pl-3.5"} ${suffix ? "pr-14" : "pr-3.5"}`}
                {...props}
            />
            {suffix && <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-app-3 text-xs">{suffix}</span>}
        </div>
    );
}

function NativeSelect({ icon: Icon, value, onChange, children, placeholder, error }) {
    return (
        <div className="relative">
            {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-app-3 pointer-events-none z-10" />}
            <select value={value} onChange={onChange} style={{ backgroundImage: "none" }}
                className={`${INPUT_BASE} ${error ? INPUT_ERROR : INPUT_NORMAL} ${Icon ? "pl-10" : "pl-3.5"} pr-9 appearance-none ${value ? "text-app" : "text-app-3"}`}>
                <option value="" disabled>{placeholder}</option>
                {children}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-app-3 pointer-events-none" />
        </div>
    );
}

function StepDots({ total, current }) {
    return (
        <div className="flex items-center gap-1.5 ml-auto">
            {Array.from({ length: total }).map((_, i) => (
                <div key={i} className={`rounded-full transition-all duration-300 ${
                    i === current ? "w-6 h-1.5 bg-accent-app" :
                    i < current  ? "w-1.5 h-1.5 bg-accent-app/40" :
                                   "w-1.5 h-1.5 bg-app-2/30"}`} />
            ))}
        </div>
    );
}

function PrimaryBtn({ children, onClick, type = "button", disabled, loading }) {
    return (
        <button type={type} onClick={onClick} disabled={disabled || loading}
            className="w-full h-12 rounded-xl bg-accent-app text-on-accent font-bold text-sm flex items-center justify-center gap-2 hover:bg-accent-app-hover transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="auth-primary-btn">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : children}
        </button>
    );
}

function GhostBtn({ children, onClick }) {
    return (
        <button type="button" onClick={onClick}
            className="w-full h-12 rounded-xl border border-app text-app font-semibold text-sm flex items-center justify-center gap-2 hover:bg-app-2/30 transition-all">
            {children}
        </button>
    );
}

// ─── Social OAuth card ────────────────────────────────────────────────────────

function SocialConnectCard({ platform, platformKey, Icon, connectedData, onConnected, onDisconnected }) {
    const [connecting, setConnecting] = useState(false);
    const [oauthError, setOauthError] = useState("");
    const [showManual, setShowManual] = useState(false);
    const [manualHandle, setManualHandle] = useState("");
    const connected = !!connectedData;

    const handleConnect = () => {
        setConnecting(true);
        setOauthError("");
        const popup = window.open(
            getOAuthUrl(platformKey),
            `oauth_${platformKey}`,
            "width=600,height=700,scrollbars=yes,resizable=yes",
        );
        if (!popup) {
            setConnecting(false);
            setOauthError("Popup blocked — please allow popups and try again.");
            return;
        }
        const listener = (evt) => {
            if (evt.data?.platform !== platformKey) return;
            window.removeEventListener("message", listener);
            clearInterval(checkClosed);
            setConnecting(false);
            if (evt.data.connected) {
                onConnected(evt.data);
            } else {
                const err = evt.data.error || "";
                if (err.toLowerCase().includes("not configured")) {
                    setShowManual(true);
                } else {
                    setOauthError(err || "Connection failed — please try again.");
                }
            }
        };
        window.addEventListener("message", listener);
        const checkClosed = setInterval(() => {
            if (popup?.closed) { clearInterval(checkClosed); window.removeEventListener("message", listener); setConnecting(false); }
        }, 800);
    };

    const handleManualAdd = () => {
        const handle = manualHandle.trim();
        if (!handle) return;
        onConnected({
            platform:    platformKey,
            connected:   true,
            username:    handle.startsWith("@") ? handle : `@${handle}`,
            manual:      true,
        });
    };

    if (connected) {
        return (
            <motion.div className="rounded-xl border border-accent-app/30 bg-accent-app/5 p-3.5">
                <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-accent-app/15 flex items-center justify-center flex-shrink-0">
                        <Icon className="h-4 w-4 text-accent-app" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.15em] font-bold mb-0.5 text-accent-app">
                            {platform} · {connectedData.manual ? "Linked" : "Verified"}
                        </p>
                        <p className="text-app text-sm truncate font-medium">{connectedData.username || connectedData.displayName}</p>
                        {connectedData.followers != null && (
                            <p className="text-app-3 text-[10px]">{Number(connectedData.followers).toLocaleString()} followers</p>
                        )}
                        {connectedData.subscribers != null && (
                            <p className="text-app-3 text-[10px]">{Number(connectedData.subscribers).toLocaleString()} subscribers</p>
                        )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="h-5 w-5 rounded-full bg-accent-app/20 flex items-center justify-center">
                            <Check className="h-3 w-3 text-accent-app" strokeWidth={2.5} />
                        </div>
                        <button onClick={onDisconnected}
                            className="h-7 px-2 rounded-lg border border-red-500/30 text-red-400 text-[10px] font-semibold hover:bg-red-500/10 transition-all">
                            Remove
                        </button>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <div className="rounded-xl border border-app bg-app-2/30 p-3.5">
            <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-app-2/40 flex items-center justify-center flex-shrink-0">
                    <Icon className="h-4 w-4 text-app-3" />
                </div>
                {showManual ? (
                    <div className="flex-1 flex items-center gap-2">
                        <input type="text" placeholder="@yourhandle" value={manualHandle}
                            onChange={e => setManualHandle(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && handleManualAdd()}
                            className="flex-1 bg-transparent text-app text-sm outline-none placeholder-app-3" />
                        <button onClick={handleManualAdd}
                            className="h-7 px-3 rounded-lg bg-accent-app/10 border border-accent-app/20 text-accent-app text-xs font-semibold hover:bg-accent-app/20 transition-all flex-shrink-0">
                            Add
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.15em] font-bold mb-0.5 text-app-3">{platform}</p>
                            {oauthError ? (
                                <p className="text-red-400 text-[10px] leading-snug">{oauthError}</p>
                            ) : (
                                <p className="text-app-3 text-xs">Connect to verify & fetch stats</p>
                            )}
                        </div>
                        <button onClick={handleConnect} disabled={connecting}
                            className="h-7 px-3 rounded-lg bg-accent-app/10 border border-accent-app/20 text-accent-app text-xs font-semibold hover:bg-accent-app/20 transition-all flex items-center gap-1.5 flex-shrink-0 disabled:opacity-50">
                            {connecting && <Loader2 className="h-3 w-3 animate-spin" />}
                            {connecting ? "Connecting…" : "Connect"}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

// ─── Close Confirm Overlay ────────────────────────────────────────────────────

function CloseConfirmOverlay({ onContinue, onCancel }) {
    return (
        <motion.div
            key="close-confirm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl px-8 text-center"
            style={{ background: "var(--ui-close-confirm-bg)", backdropFilter: "blur(4px)" }}
        >
            <motion.div
                initial={{ scale: 0.8, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
                <div className="h-16 w-16 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mx-auto mb-5">
                    <AlertTriangle className="h-7 w-7 text-amber-400" />
                </div>
                <h3 className="font-heading text-xl font-bold tracking-tight text-app mb-2">
                    Leave your application?
                </h3>
                <p className="text-app-2 text-sm leading-relaxed mb-7 max-w-xs">
                    Your progress will not be saved. Are you sure you want to cancel your application?
                </p>
                <div className="flex flex-col gap-3 w-full max-w-xs mx-auto">
                    <PrimaryBtn onClick={onContinue}>
                        Continue Application
                    </PrimaryBtn>
                    <button
                        onClick={onCancel}
                        className="h-12 rounded-xl border border-red-500/30 text-red-400 font-semibold text-sm hover:bg-red-500/10 transition-all"
                        data-testid="confirm-cancel-application"
                    >
                        Cancel Application
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ─── Welcome ──────────────────────────────────────────────────────────────────

function WelcomeView({ onLogin, onSignup }) {
    return (
        <motion.div key="welcome" variants={SLIDE} initial="hidden" animate="visible" exit="exit"
            className="flex flex-col items-center text-center gap-8 py-2">
            <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ui-input border border-app mb-5">
                    <Sparkles className="h-3.5 w-3.5 text-accent-app" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent-app">Join ViewPay Africa</span>
                </div>
                <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tighter text-app leading-[1.05]">
                    Let's build the{" "}
                    <em className="not-italic font-display text-accent-app text-glow-accent">
                        African creator stack.
                    </em>
                </h2>
                <p className="mt-3 text-app-2 text-sm leading-relaxed max-w-sm mx-auto">
                    Nigeria's first pay-per-view creator economy platform. Sign up in minutes, get paid in Naira.
                </p>
            </div>
            <div className="w-full flex flex-col gap-3 max-w-xs">
                <PrimaryBtn onClick={onSignup}>Create an Account <ArrowRight className="h-4 w-4" /></PrimaryBtn>
                <GhostBtn onClick={onLogin}>Log In</GhostBtn>
            </div>
            <p className="text-app-3 text-xs leading-relaxed max-w-xs">
                By continuing you agree to our{" "}
                <button className="text-accent-app/80 hover:text-accent-app underline-offset-2 hover:underline transition-colors">Terms of Service</button>
                {" & "}
                <button className="text-accent-app/80 hover:text-accent-app underline-offset-2 hover:underline transition-colors">Privacy Policy</button>.
            </p>
        </motion.div>
    );
}

// ─── Login ────────────────────────────────────────────────────────────────────

function LoginView({ onBack, onSignup, onSuccess, signupSuccessMsg = "" }) {
    const [phase, setPhase]           = useState("creds"); // "creds" | "otp"
    const [email, setEmail]           = useState("");
    const [password, setPass]         = useState("");
    const [showPw, setShowPw]         = useState(false);
    const [loading, setLoad]          = useState(false);
    const [googleLoading, setGLoad]   = useState(false);
    const [error, setError]           = useState("");
    const [pendingUser, setPending]   = useState(null); // { type, user }
    const [otp, setOtp]               = useState("");
    const [otpError, setOtpError]     = useState("");
    const [verifyingOtp, setVerOtp]   = useState(false);
    const [sendingOtp, setSendOtp]    = useState(false);
    const [resendCooldown, setResend] = useState(0);

    useEffect(() => {
        if (resendCooldown <= 0) return;
        const t = setTimeout(() => setResend(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [resendCooldown]);

    const dispatchOtp = async (user) => {
        setSendOtp(true);
        const res = user.phone
            ? await apiSendPhoneOtp(user.phone, user.email)
            : await apiSendVerification(user.email);
        setSendOtp(false);
        if (!res.sent) { setError(res.message || "Failed to send verification code."); return false; }
        setResend(60);
        return true;
    };

    const submit = async (e) => {
        e.preventDefault();
        if (!email.trim() || !password) { setError("Please enter your email and password."); return; }
        setError(""); setLoad(true);
        const res = await apiLogin(email.trim(), password);
        setLoad(false);
        if (!res.success) { setError(res.message); return; }
        const sent = await dispatchOtp(res.user);
        if (!sent) return;
        setPending({ type: res.type, user: res.user });
        setOtp(""); setOtpError("");
        setPhase("otp");
    };

    const verifyOtp = async (e) => {
        e.preventDefault();
        if (otp.trim().length !== 6) { setOtpError("Enter the 6-digit code."); return; }
        setVerOtp(true); setOtpError("");
        const res = pendingUser.user.phone
            ? await apiVerifyPhoneOtp(pendingUser.user.phone, otp.trim())
            : await apiVerifyCode(pendingUser.user.email, otp.trim());
        setVerOtp(false);
        if (!res.valid) { setOtpError(res.message); return; }
        onSuccess(pendingUser.type, pendingUser.user.email, pendingUser.user);
    };

    const handleGoogleLogin = () => {
        setError(""); setGLoad(true);
        const popup = window.open("http://localhost:8000/api/oauth/google/start?type=login",
            "google_login", "width=520,height=620,scrollbars=yes,resizable=yes");
        if (!popup) { setGLoad(false); setError("Popup blocked — please allow popups and try again."); return; }
        const listener = async (evt) => {
            if (evt.data?.platform !== "google") return;
            window.removeEventListener("message", listener);
            clearInterval(checkClosed);
            if (!evt.data.connected) { setGLoad(false); setError(evt.data.error || "Google sign-in failed."); return; }
            const res = await apiGoogleLogin(evt.data.email);
            setGLoad(false);
            if (!res.success) { setError(res.message); return; }
            onSuccess(res.type, res.user.email, res.user); // Google: no 2FA
        };
        window.addEventListener("message", listener);
        const checkClosed = setInterval(() => {
            if (popup?.closed) { clearInterval(checkClosed); window.removeEventListener("message", listener); setGLoad(false); }
        }, 800);
    };

    const otpTarget = pendingUser?.user?.phone || pendingUser?.user?.email || "";
    const otpLabel  = pendingUser?.user?.phone ? `phone ending ${pendingUser.user.phone.slice(-4)}` : pendingUser?.user?.email;

    if (phase === "otp") return (
        <motion.div key="login-otp" variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            <button onClick={() => { setPhase("creds"); setPending(null); setError(""); }}
                className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm mb-6">
                <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <h3 className="font-heading text-2xl font-bold tracking-tight text-app mb-1">Verify it's you</h3>
            <p className="text-app-2 text-sm mb-6 leading-relaxed">
                A 6-digit code was sent to your{" "}
                <span className="text-app font-semibold">{otpLabel}</span>. Enter it to continue.
            </p>

            <form onSubmit={verifyOtp} className="flex flex-col gap-4">
                <input
                    type="text" inputMode="numeric" maxLength={6} placeholder="000000"
                    value={otp}
                    onChange={e => { setOtp(e.target.value.replace(/\D/g, "").slice(0, 6)); setOtpError(""); }}
                    autoFocus
                    className={`${INPUT_BASE} ${otpError ? INPUT_ERROR : INPUT_NORMAL} text-center text-2xl font-bold tracking-[0.5em] pl-3.5 pr-3.5`}
                />
                <AnimatePresence>
                    {otpError && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                            <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 flex gap-2.5">
                                <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="text-red-300 text-xs">{otpError}</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <PrimaryBtn type="submit" loading={verifyingOtp} disabled={otp.length !== 6}>
                    <Check className="h-4 w-4" /> Confirm &amp; Log In
                </PrimaryBtn>
            </form>

            <div className="mt-5 text-center">
                <p className="text-app-3 text-xs mb-1">Didn't receive the code?</p>
                <button type="button" disabled={resendCooldown > 0 || sendingOtp}
                    onClick={() => dispatchOtp(pendingUser.user)}
                    className="text-accent-app text-xs font-semibold hover:underline underline-offset-2 disabled:opacity-40 disabled:cursor-not-allowed">
                    {sendingOtp ? "Sending…" : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                </button>
            </div>
        </motion.div>
    );

    return (
        <motion.div key="login" variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            <button onClick={onBack} className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm mb-6" data-testid="auth-back-btn">
                <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <h3 className="font-heading text-2xl font-bold tracking-tight text-app mb-1">Welcome back</h3>
            <p className="text-app-2 text-sm mb-5">Log in to your ViewPay account.</p>

            {/* Signup success banner */}
            {signupSuccessMsg && (
                <div className="mb-4 rounded-xl bg-accent-app/10 border border-accent-app/25 p-3.5 flex gap-2.5">
                    <Check className="h-4 w-4 text-accent-app flex-shrink-0 mt-0.5" />
                    <p className="text-accent-app text-xs leading-relaxed">{signupSuccessMsg}</p>
                </div>
            )}

            {/* Google login */}
            <button type="button" onClick={handleGoogleLogin} disabled={googleLoading}
                className="w-full h-12 rounded-xl border border-app bg-surface flex items-center justify-center gap-3 font-semibold text-sm text-app hover:bg-app-2/40 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mb-4">
                {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon size={18} />}
                {googleLoading ? "Signing in…" : "Continue with Google"}
            </button>

            <div className="flex items-center gap-3 mb-5">
                <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
                <span className="text-app-3 text-xs font-medium">or use email</span>
                <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
            </div>

            <AnimatePresence>
                {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-4 overflow-hidden">
                        <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 flex gap-2.5">
                            <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-red-300 text-sm">{error}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={submit} className="flex flex-col gap-4">
                <FieldWrap label="Email" icon={Mail}>
                    <TextInput icon={Mail} type="email" placeholder="you@example.com" value={email}
                        onChange={e => { setEmail(e.target.value); setError(""); }} data-testid="login-email" />
                </FieldWrap>
                <FieldWrap label="Password">
                    <div className="relative">
                        <input type={showPw ? "text" : "password"} placeholder="••••••••" value={password}
                            onChange={e => { setPass(e.target.value); setError(""); }} data-testid="login-password"
                            className={`${INPUT_BASE} ${INPUT_NORMAL} pl-3.5 pr-11`} />
                        <button type="button" onClick={() => setShowPw(v => !v)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-app-3 hover:text-app transition-colors" data-testid="toggle-password">
                            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </FieldWrap>
                <div className="flex justify-end">
                    <button type="button" className="text-accent-app/80 hover:text-accent-app text-xs underline-offset-2 hover:underline transition-colors">
                        Forgot password?
                    </button>
                </div>
                <PrimaryBtn type="submit" loading={loading || sendingOtp}>
                    {sendingOtp ? "Sending code…" : <><span>Log In</span> <ArrowRight className="h-4 w-4" /></>}
                </PrimaryBtn>
            </form>
            <p className="mt-5 text-center text-app-3 text-sm">
                Don't have an account?{" "}
                <button onClick={onSignup} className="text-accent-app hover:text-accent-app font-semibold transition-colors" data-testid="go-to-signup">Sign up</button>
            </p>
        </motion.div>
    );
}

// ─── Signup type ──────────────────────────────────────────────────────────────

function SignupTypeView({ onBack, onCreator, onBrand }) {
    return (
        <motion.div key="signup-type" variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            <button onClick={onBack} className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm mb-6" data-testid="auth-back-btn">
                <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <h3 className="font-heading text-2xl font-bold tracking-tight text-app mb-1">Create your account</h3>
            <p className="text-app-2 text-sm mb-8">Who are you joining as?</p>
            <div className="grid gap-4">
                {[
                    { label: "Content Creator", desc: "Post content, earn ₦ per verified view. No follower minimum required.", Icon: User, colorVar: "--brand-accent", onClick: onCreator, testId: "signup-as-creator" },
                    { label: "Brand / Business", desc: "Launch performance campaigns. Pay only for verified views across Nigeria.", Icon: Building2, colorVar: "--brand-primary", onClick: onBrand, testId: "signup-as-brand" },
                ].map(({ label, desc, Icon, colorVar, onClick, testId }) => (
                    <button key={label} onClick={onClick} data-testid={testId}
                        className="group relative rounded-2xl border border-app bg-app-2/30 p-5 text-left hover:border-accent-app/30 hover:bg-app-2/40 transition-all">
                        <div className="flex items-start gap-4">
                            <div className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ background: `color-mix(in srgb, var(${colorVar}) 10%, transparent)`, border: `1px solid color-mix(in srgb, var(${colorVar}) 20%, transparent)` }}>
                                <Icon className="h-5 w-5" style={{ color: `var(${colorVar})` }} />
                            </div>
                            <div>
                                <p className="font-bold text-app text-sm mb-1">{label}</p>
                                <p className="text-app-3 text-xs leading-relaxed">{desc}</p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-app-3 group-hover:text-accent-app transition-colors ml-auto mt-1 flex-shrink-0" />
                        </div>
                    </button>
                ))}
            </div>
            <p className="mt-6 text-center text-app-3 text-sm">
                Already have an account?{" "}
                <button onClick={onBack} className="text-accent-app hover:text-accent-app font-semibold transition-colors">Log in</button>
            </p>
        </motion.div>
    );
}

// ─── Google icon SVG ─────────────────────────────────────────────────────────

function GoogleIcon({ size = 18 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.64 9.2045c0-.6381-.0573-1.2518-.1636-1.8409H9v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9087c1.7018-1.5668 2.6836-3.874 2.6836-6.615z" fill="#4285F4"/>
            <path d="M9 18c2.43 0 4.4673-.806 5.9564-2.1805l-2.9087-2.2581c-.8059.54-1.8368.859-3.0477.859-2.3441 0-4.3282-1.5831-5.036-3.7104H.9574v2.3318C2.4382 15.9832 5.4818 18 9 18z" fill="#34A853"/>
            <path d="M3.964 10.71c-.18-.54-.2822-1.1168-.2822-1.71s.1023-1.17.2822-1.71V4.9582H.9574C.3477 6.1731 0 7.5477 0 9s.3477 2.8268.9574 4.0418L3.964 10.71z" fill="#FBBC05"/>
            <path d="M9 3.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5813-2.5814C13.4632.8918 11.4259 0 9 0 5.4818 0 2.4382 2.0168.9574 4.9582L3.964 7.29C4.6718 5.1627 6.6559 3.5795 9 3.5795z" fill="#EA4335"/>
        </svg>
    );
}

// ─── Auth entry views (Google + email) ────────────────────────────────────────

function AuthEntryView({ type, onBack, onLogin, onContinue, onGoogleSuccess, onGoogleLogin }) {
    const [phase, setPhase]               = useState("email"); // "email" | "code"
    const [email, setEmail]               = useState("");
    const [code, setCode]                 = useState("");
    const [sending, setSending]           = useState(false);
    const [verifying, setVerifying]       = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [error, setError]               = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);

    const isCreator = type === "creator";
    const title     = isCreator ? "Join as a Creator" : "Join as a Brand";
    const subtitle  = isCreator
        ? "Earn ₦ for every verified view of your content."
        : "Launch performance campaigns and pay only for verified views.";

    // Countdown for resend
    useEffect(() => {
        if (resendCooldown <= 0) return;
        const t = setTimeout(() => setResendCooldown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [resendCooldown]);

    const sendCode = async (emailVal) => {
        setSending(true); setError("");
        const res = await apiSendVerification(emailVal);
        setSending(false);
        if (!res.sent) { setError(res.message); return false; }
        setResendCooldown(60);
        return true;
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        const trimmed = email.trim().toLowerCase();
        if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setError("Please enter a valid email address."); return;
        }
        setError("");
        setSending(true);
        const available = await apiCheckEmail(trimmed);
        setSending(false);
        if (!available) {
            setError("An account with this email already exists.");
            return;
        }
        const ok = await sendCode(trimmed);
        if (ok) { setEmail(trimmed); setCode(""); setPhase("code"); }
    };

    const handleConfirmCode = async (e) => {
        e.preventDefault();
        if (code.trim().length !== 6) { setError("Enter the 6-digit code."); return; }
        setVerifying(true); setError("");
        const res = await apiVerifyCode(email, code.trim());
        setVerifying(false);
        if (!res.valid) { setError(res.message); return; }
        onContinue(email);
    };

    const handleGoogle = () => {
        setError(""); setGoogleLoading(true);
        const popup = window.open(
            `http://localhost:8000/api/oauth/google/start?type=${type}`,
            "google_signin",
            "width=520,height=620,scrollbars=yes,resizable=yes",
        );
        if (!popup) { setGoogleLoading(false); setError("Popup blocked — please allow popups and try again."); return; }
        const listener = async (evt) => {
            if (evt.data?.platform !== "google") return;
            window.removeEventListener("message", listener);
            clearInterval(checkClosed);
            if (!evt.data.connected) { setGoogleLoading(false); setError(evt.data.error || "Google sign-in failed."); return; }
            // Check if account already exists → auto-login
            const loginRes = await apiGoogleLogin(evt.data.email);
            setGoogleLoading(false);
            if (loginRes.success) {
                onGoogleLogin(loginRes.type, loginRes.user?.email, loginRes.user);
            } else if (loginRes.status === 401) {
                // Account exists but was registered with email/password
                setError(loginRes.message);
            } else {
                // 404 — no account found, proceed to signup
                onGoogleSuccess(evt.data);
            }
        };
        window.addEventListener("message", listener);
        const checkClosed = setInterval(() => {
            if (popup?.closed) { clearInterval(checkClosed); window.removeEventListener("message", listener); setGoogleLoading(false); }
        }, 800);
    };

    return (
        <motion.div key={`${type}-entry`} variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            <button onClick={phase === "code" ? () => { setPhase("email"); setError(""); setCode(""); } : onBack}
                className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm mb-6">
                <ArrowLeft className="h-4 w-4" /> Back
            </button>

            {phase === "email" && (<>
                <h3 className="font-heading text-2xl font-bold tracking-tight text-app mb-1">{title}</h3>
                <p className="text-app-2 text-sm mb-7 leading-relaxed">{subtitle}</p>

                {/* Google button */}
                <button type="button" onClick={handleGoogle} disabled={googleLoading}
                    className="w-full h-12 rounded-xl border border-app bg-surface flex items-center justify-center gap-3 font-semibold text-sm text-app hover:bg-app-2/40 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">
                    {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon size={18} />}
                    {googleLoading ? "Signing in with Google…" : "Continue with Google"}
                </button>

                <div className="flex items-center gap-3 my-5">
                    <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
                    <span className="text-app-3 text-xs font-medium">or use email</span>
                    <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
                </div>

                <form onSubmit={handleVerify} className="flex flex-col gap-3">
                    <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-app-3 pointer-events-none" />
                        <input type="email" placeholder="Enter your email address" value={email}
                            onChange={e => { setEmail(e.target.value); setError(""); }}
                            autoComplete="email" autoFocus
                            className={`${INPUT_BASE} ${error ? INPUT_ERROR : INPUT_NORMAL} pl-10 pr-3.5`} />
                    </div>
                    <AnimatePresence>
                        {error && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-3 flex gap-2.5">
                                    <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-red-300 text-xs leading-relaxed">{error}</p>
                                        {error.includes("already exists") && (
                                            <button type="button" onClick={onLogin}
                                                className="text-accent-app text-xs font-semibold underline-offset-2 hover:underline mt-1">
                                                Log in instead →
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <PrimaryBtn type="submit" loading={sending}>
                        Verify <ArrowRight className="h-4 w-4" />
                    </PrimaryBtn>
                </form>

                <p className="mt-5 text-center text-app-3 text-xs">
                    Already have an account?{" "}
                    <button onClick={onLogin} className="text-accent-app font-semibold hover:underline underline-offset-2">Log in</button>
                </p>
                <p className="mt-3 text-center text-app-3 text-[10px] leading-relaxed max-w-xs mx-auto">
                    By continuing you agree to our{" "}
                    <span className="text-accent-app/80 hover:text-accent-app cursor-pointer hover:underline underline-offset-2">Terms of Service</span>
                    {" & "}
                    <span className="text-accent-app/80 hover:text-accent-app cursor-pointer hover:underline underline-offset-2">Privacy Policy</span>.
                </p>
            </>)}

            {phase === "code" && (<>
                <div className="mb-6">
                    <h3 className="font-heading text-2xl font-bold tracking-tight text-app mb-1">Check your inbox</h3>
                    <p className="text-app-2 text-sm leading-relaxed">
                        We sent a 6-digit code to{" "}
                        <span className="text-app font-semibold">{email}</span>.
                        Enter it below to continue.
                    </p>
                </div>

                <form onSubmit={handleConfirmCode} className="flex flex-col gap-4">
                    <div>
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="000000"
                            value={code}
                            onChange={e => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }}
                            autoFocus
                            className={`${INPUT_BASE} ${error ? INPUT_ERROR : INPUT_NORMAL} pl-3.5 pr-3.5 text-center text-2xl font-bold tracking-[0.5em]`}
                            style={{ letterSpacing: "0.5em" }}
                        />
                        <p className="text-app-3/60 text-[10px] mt-1.5 text-center">Code expires in 10 minutes</p>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-3 flex gap-2.5">
                                    <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                                    <p className="text-red-300 text-xs leading-relaxed">{error}</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <PrimaryBtn type="submit" loading={verifying} disabled={code.length !== 6}>
                        <Check className="h-4 w-4" /> Confirm Code
                    </PrimaryBtn>
                </form>

                <div className="mt-5 text-center">
                    <p className="text-app-3 text-xs mb-1">Didn't receive the code?</p>
                    <button
                        type="button"
                        disabled={resendCooldown > 0 || sending}
                        onClick={() => sendCode(email)}
                        className="text-accent-app text-xs font-semibold hover:underline underline-offset-2 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity">
                        {sending ? "Sending…" : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                    </button>
                </div>
            </>)}
        </motion.div>
    );
}

// ─── Creator signup ───────────────────────────────────────────────────────────

const CREATOR_STEPS = ["Personal", "Identity", "Banking", "Content"];

const CREATOR_STEPS_EMAIL  = ["Your Profile", "Phone Verification", "Set Password"];
const CREATOR_STEPS_GOOGLE = ["Your Profile", "Phone Verification"];

function CreatorSignupView({ onBack, onSuccess, prefillEmail = "", googleData = null }) {
    const isGoogle = !!googleData;
    const STEPS    = isGoogle ? CREATOR_STEPS_GOOGLE : CREATOR_STEPS_EMAIL;

    const [step, setStep]             = useState(0);
    const [loading, setLoading]       = useState(false);
    const [errors, setErrors]         = useState({});
    const [bannerError, setBanner]    = useState("");
    const [showPw, setShowPw]         = useState(false);
    const [showCPw, setShowCPw]       = useState(false);

    // Phone OTP sub-state
    const [phonePhase, setPhonePhase]     = useState("input"); // "input" | "verify" | "verified"
    const [phoneCode, setPhoneCode]       = useState("");
    const [sendingCode, setSendingCode]   = useState(false);
    const [verifyingCode, setVerifyCode]  = useState(false);
    const [codeError, setCodeError]       = useState("");
    const [resendCooldown, setResend]     = useState(0);

    const [form, setForm] = useState({
        firstName:       googleData?.firstName || "",
        lastName:        googleData?.lastName  || "",
        email:           prefillEmail || googleData?.email || "",
        phone:           "",
        dob:             "",
        state:           "",
        password:        "",
        confirmPassword: "",
        auth_method:     isGoogle ? "google" : "email",
        google_picture:  googleData?.picture  || null,
    });

    const set = useCallback((key) => (e) => {
        setForm(f => ({ ...f, [key]: e.target.value }));
        setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
        setBanner("");
    }, []);

    const setPhone = useCallback((e) => {
        const val = e.target.value.replace(/\D/g, "").slice(0, 11);
        setForm(f => ({ ...f, phone: val }));
        setErrors(prev => { const n = { ...prev }; delete n.phone; return n; });
        if (phonePhase !== "input") setPhonePhase("input"); // reset OTP if number changes
    }, [phonePhase]);

    useEffect(() => {
        if (resendCooldown <= 0) return;
        const t = setTimeout(() => setResend(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [resendCooldown]);

    const sendPhoneCode = async () => {
        if (form.phone.length !== 11) { setErrors(e => ({ ...e, phone: "Enter your 11-digit phone number first." })); return; }
        setSendingCode(true); setCodeError("");
        const res = await apiSendPhoneOtp(form.phone, form.email);
        setSendingCode(false);
        if (!res.sent) { setCodeError(res.message); return; }
        setPhoneCode(""); setPhonePhase("verify"); setResend(60);
    };

    const verifyPhoneCode = async () => {
        if (phoneCode.trim().length !== 6) { setCodeError("Enter the 6-digit code."); return; }
        setVerifyCode(true); setCodeError("");
        const res = await apiVerifyPhoneOtp(form.phone, phoneCode.trim());
        setVerifyCode(false);
        if (!res.valid) { setCodeError(res.message); return; }
        setPhonePhase("verified");
    };

    const doSubmit = async () => {
        setLoading(true);
        const result = await apiRegisterCreator(form, null);
        setLoading(false);
        if (!result.success) {
            setBanner(result.message);
            if (result.field === "phone") { setStep(1); setPhonePhase("input"); }
            return;
        }
        onSuccess("creator", form.email, null);
    };

    const handleNext = async () => {
        setBanner(""); setErrors({});

        if (step === 0) {
            const errs = {};
            if (!form.firstName.trim()) errs.firstName = "First name is required.";
            if (!form.lastName.trim())  errs.lastName  = "Last name is required.";
            if (!form.dob) errs.dob = "Date of birth is required.";
            else if (getAge(form.dob) < 15) errs.dob = "You must be at least 15 years old.";
            if (!form.state) errs.state = "Please select your state.";
            if (Object.keys(errs).length > 0) { setErrors(errs); return; }
            setStep(1);

        } else if (step === 1) {
            if (phonePhase !== "verified") {
                if (phonePhase === "input") setErrors({ phone: "Please verify your phone number to continue." });
                else setCodeError("Please enter the code sent to your phone.");
                return;
            }
            if (isGoogle) { await doSubmit(); }
            else { setStep(2); }

        } else if (step === 2) {
            const errs = {};
            if (!form.password || form.password.length < 8) errs.password = "Password must be at least 8 characters.";
            if (form.password !== form.confirmPassword)      errs.confirmPassword = "Passwords do not match.";
            if (Object.keys(errs).length > 0) { setErrors(errs); return; }
            await doSubmit();
        }
    };

    const prev = () => {
        setBanner(""); setErrors({});
        if (step > 0) { setStep(s => s - 1); if (step === 1) setPhonePhase("input"); }
        else onBack();
    };

    return (
        <motion.div key="creator-signup" variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            <div className="flex items-center gap-3 mb-5">
                <button onClick={prev} className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm flex-shrink-0" data-testid="auth-back-btn">
                    <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="flex-1 min-w-0">
                    <p className="text-app-3 text-xs uppercase tracking-[0.18em] font-bold">
                        Creator Sign Up {isGoogle && <span className="text-accent-app">· Google</span>}
                    </p>
                    <h3 className="font-heading text-xl font-bold tracking-tight text-app">{STEPS[step]}</h3>
                </div>
                <StepDots total={STEPS.length} current={step} />
            </div>

            <AnimatePresence>
                {bannerError && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-4 overflow-hidden">
                        <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 flex gap-3">
                            <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-red-300 text-xs leading-relaxed">{bannerError}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">

                {/* ── Step 0: Profile ── */}
                {step === 0 && (
                    <motion.div key="cs0" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        {isGoogle && (
                            <div className="rounded-2xl border border-app bg-app-2/30 p-4 flex items-center gap-3">
                                {googleData?.picture
                                    ? <img src={googleData.picture} alt="" className="h-11 w-11 rounded-full object-cover flex-shrink-0" />
                                    : <div className="h-11 w-11 rounded-full bg-accent-app/20 flex items-center justify-center flex-shrink-0 text-accent-app font-bold text-sm">
                                        {(googleData?.firstName?.[0] || "G").toUpperCase()}
                                      </div>
                                }
                                <div className="min-w-0">
                                    <p className="text-app font-semibold text-sm truncate">{googleData?.name || `${googleData?.firstName} ${googleData?.lastName}`}</p>
                                    <p className="text-app-3 text-xs truncate">{googleData?.email}</p>
                                </div>
                                <div className="ml-auto flex-shrink-0">
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold"
                                        style={{ background: "color-mix(in srgb, var(--brand-accent) 10%, transparent)", color: "var(--brand-accent)" }}>
                                        <Check className="h-3 w-3" /> Google
                                    </div>
                                </div>
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                            <FieldWrap label="First Name" icon={User} error={errors.firstName}>
                                <TextInput icon={User} value={form.firstName} onChange={set("firstName")} error={errors.firstName} autoFocus={!isGoogle} />
                            </FieldWrap>
                            <FieldWrap label="Last Name" icon={User} error={errors.lastName}>
                                <TextInput icon={User} value={form.lastName} onChange={set("lastName")} error={errors.lastName} />
                            </FieldWrap>
                        </div>
                        {!isGoogle && (
                            <FieldWrap label="Email Address" icon={Mail}>
                                <TextInput icon={Mail} type="email" value={form.email} locked />
                            </FieldWrap>
                        )}
                        <FieldWrap label="Date of Birth" icon={Calendar} error={errors.dob}>
                            <TextInput icon={Calendar} type="date" value={form.dob} onChange={set("dob")} error={errors.dob} max={maxDobDate()} />
                            {!errors.dob && <p className="text-app-3/60 text-[10px]">Minimum age: 15 years</p>}
                        </FieldWrap>
                        <FieldWrap label="State of Residency" icon={MapPin} error={errors.state}>
                            <NativeSelect icon={MapPin} value={form.state} onChange={set("state")} placeholder="Select your state" error={errors.state}>
                                {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                            </NativeSelect>
                        </FieldWrap>
                    </motion.div>
                )}

                {/* ── Step 1: Phone Verification ── */}
                {step === 1 && (
                    <motion.div key="cs1" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <div className="rounded-xl bg-app-2/30 border border-app p-3.5">
                            <p className="text-app-3 text-xs leading-relaxed">
                                We'll send a 6-digit code to your phone number to verify it's yours.{" "}
                                <span className="text-app-3/60">(Code delivered via email in dev mode.)</span>
                            </p>
                        </div>

                        <FieldWrap label="Phone Number" icon={Phone} error={errors.phone}>
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <TextInput icon={Phone} inputMode="numeric" placeholder="08012345678"
                                        value={form.phone} onChange={setPhone} error={errors.phone}
                                        autoFocus locked={phonePhase === "verified"}
                                        suffix={form.phone ? `${form.phone.length}/11` : undefined} />
                                </div>
                                {phonePhase !== "verified" && (
                                    <button type="button" onClick={sendPhoneCode}
                                        disabled={sendingCode || form.phone.length !== 11}
                                        className="flex-shrink-0 h-12 px-4 rounded-xl text-xs font-semibold border transition-all
                                            disabled:opacity-40 disabled:cursor-not-allowed"
                                        style={{ borderColor: "var(--brand-accent)", color: "var(--brand-accent)",
                                                 background: "color-mix(in srgb, var(--brand-accent) 8%, transparent)" }}>
                                        {sendingCode ? <Loader2 className="h-4 w-4 animate-spin" /> : phonePhase === "verify" ? "Resend" : "Send Code"}
                                    </button>
                                )}
                            </div>
                        </FieldWrap>

                        {phonePhase === "verified" && (
                            <div className="rounded-xl bg-accent-app/8 border border-accent-app/25 p-3.5 flex items-center gap-3">
                                <div className="h-6 w-6 rounded-full bg-accent-app/20 flex items-center justify-center flex-shrink-0">
                                    <Check className="h-3.5 w-3.5 text-accent-app" strokeWidth={2.5} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-accent-app text-xs font-semibold">Phone verified</p>
                                    <p className="text-app-3 text-[10px]">{form.phone}</p>
                                </div>
                                <button type="button" onClick={() => { setPhonePhase("input"); setPhoneCode(""); }}
                                    className="text-app-3 text-[10px] underline underline-offset-2 hover:text-app">Change</button>
                            </div>
                        )}

                        {phonePhase === "verify" && (
                            <div className="grid gap-3">
                                <FieldWrap label="Verification Code">
                                    <input type="text" inputMode="numeric" maxLength={6} placeholder="000000"
                                        value={phoneCode}
                                        onChange={e => { setPhoneCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setCodeError(""); }}
                                        autoFocus
                                        className={`${INPUT_BASE} ${codeError ? INPUT_ERROR : INPUT_NORMAL} text-center text-2xl font-bold tracking-[0.5em]`}
                                    />
                                </FieldWrap>
                                <AnimatePresence>
                                    {codeError && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                            <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 flex gap-2">
                                                <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                                                <p className="text-red-300 text-xs">{codeError}</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                                <button type="button" onClick={verifyPhoneCode} disabled={verifyingCode || phoneCode.length !== 6}
                                    className="w-full h-11 rounded-xl border border-accent-app/30 text-accent-app text-sm font-semibold
                                        hover:bg-accent-app/8 transition-all flex items-center justify-center gap-2 disabled:opacity-40">
                                    {verifyingCode ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                    {verifyingCode ? "Verifying…" : "Verify Code"}
                                </button>
                                <div className="text-center">
                                    <button type="button" disabled={resendCooldown > 0 || sendingCode}
                                        onClick={sendPhoneCode}
                                        className="text-app-3 text-xs hover:text-app disabled:opacity-40 disabled:cursor-not-allowed">
                                        {sendingCode ? "Sending…" : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Didn't receive it? Resend"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}

                {/* ── Step 2: Password (email flow only) ── */}
                {step === 2 && !isGoogle && (
                    <motion.div key="cs2" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <div className="rounded-xl bg-app-2/30 border border-app p-3.5">
                            <p className="text-app-3 text-xs leading-relaxed">
                                Create a strong password for your ViewPay account. You'll use this together with your email to log in.
                            </p>
                        </div>
                        <FieldWrap label="Password" error={errors.password}>
                            <div className="relative">
                                <input type={showPw ? "text" : "password"} placeholder="Min. 8 characters"
                                    value={form.password}
                                    onChange={e => { set("password")(e); setErrors(p => { const n={...p}; delete n.password; delete n.confirmPassword; return n; }); }}
                                    autoFocus
                                    className={`${INPUT_BASE} ${errors.password ? INPUT_ERROR : INPUT_NORMAL} pl-3.5 pr-11`} />
                                <button type="button" onClick={() => setShowPw(v => !v)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-app-3 hover:text-app transition-colors">
                                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </FieldWrap>
                        <FieldWrap label="Confirm Password" error={errors.confirmPassword}>
                            <div className="relative">
                                <input type={showCPw ? "text" : "password"} placeholder="Repeat password"
                                    value={form.confirmPassword} onChange={set("confirmPassword")}
                                    className={`${INPUT_BASE} ${errors.confirmPassword ? INPUT_ERROR : INPUT_NORMAL} pl-3.5 pr-11`} />
                                <button type="button" onClick={() => setShowCPw(v => !v)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-app-3 hover:text-app transition-colors">
                                    {showCPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </FieldWrap>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="mt-6">
                <PrimaryBtn onClick={handleNext} loading={loading}>
                    {step < STEPS.length - 1
                        ? <><span>Continue</span><ArrowRight className="h-4 w-4" /></>
                        : <><span>Create Account</span><Check className="h-4 w-4" /></>}
                </PrimaryBtn>
            </div>
        </motion.div>
    );
}

// ─── Brand signup ─────────────────────────────────────────────────────────────

const BRAND_STEPS = ["Company", "Business", "Contact"];

function BrandSignupView({ onBack, onSuccess, prefillEmail = "", googleData = null }) {
    const [step, setStep]       = useState(0);
    const [loading, setLoading] = useState(false);
    const [form, setForm]       = useState({
        brandName: "", industry: "", website: "", socialHandle: "",
        rcNumber: "", tin: "", address: "", companySize: "",
        contactName: googleData?.name || "", contactEmail: prefillEmail || googleData?.email || "", contactPhone: "", contactRole: "", idType: "",
    });

    const set = useCallback((key) => (e) => setForm(f => ({ ...f, [key]: e.target.value })), []);

    const next = async () => {
        if (step < BRAND_STEPS.length - 1) { setStep(s => s + 1); return; }
        setLoading(true);
        const result = await apiRegisterBrand(form);
        setLoading(false);
        if (!result.success) {
            // surface error on the last step's contact email field
            return;
        }
        onSuccess("brand", form.contactEmail, {
            email: form.contactEmail, brandName: form.brandName,
            industry: form.industry, contactName: form.contactName,
        });
    };
    const prev = () => step > 0 ? setStep(s => s - 1) : onBack();

    return (
        <motion.div key="brand-signup" variants={SLIDE} initial="hidden" animate="visible" exit="exit">
            <div className="flex items-center gap-3 mb-6">
                <button onClick={prev} className="flex items-center gap-1.5 text-app-3 hover:text-app transition-colors text-sm" data-testid="auth-back-btn">
                    <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="flex-1">
                    <p className="text-app-3 text-xs uppercase tracking-[0.18em] font-bold">Brand Sign Up</p>
                    <h3 className="font-heading text-xl font-bold tracking-tight text-app">{BRAND_STEPS[step]}</h3>
                </div>
                <StepDots total={BRAND_STEPS.length} current={step} />
            </div>
            <AnimatePresence mode="wait">
                {step === 0 && (
                    <motion.div key="b0" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <FieldWrap label="Brand / Company Name" icon={Building2}>
                            <TextInput icon={Building2} placeholder="Dangote Industries Ltd." value={form.brandName} onChange={set("brandName")} data-testid="brand-name" />
                        </FieldWrap>
                        <FieldWrap label="Industry" icon={Briefcase}>
                            <NativeSelect icon={Briefcase} value={form.industry} onChange={set("industry")} placeholder="Select industry">
                                {BRAND_INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                            </NativeSelect>
                        </FieldWrap>
                        <FieldWrap label="Company Website" icon={Globe}>
                            <TextInput icon={Globe} type="url" placeholder="https://yourcompany.com" value={form.website} onChange={set("website")} data-testid="brand-website" />
                        </FieldWrap>
                        <FieldWrap label="Instagram / Twitter Handle" icon={Instagram}>
                            <TextInput icon={Instagram} placeholder="@yourBrand" value={form.socialHandle} onChange={set("socialHandle")} data-testid="brand-social" />
                        </FieldWrap>
                    </motion.div>
                )}
                {step === 1 && (
                    <motion.div key="b1" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <FieldWrap label="RC Number (CAC Registration)" icon={FileText}>
                            <TextInput icon={FileText} placeholder="RC 1234567" value={form.rcNumber} onChange={set("rcNumber")} data-testid="brand-rc-number" />
                        </FieldWrap>
                        <FieldWrap label="Tax Identification Number (TIN)" icon={Hash}>
                            <TextInput icon={Hash} placeholder="12 digits" value={form.tin} onChange={set("tin")} data-testid="brand-tin" />
                        </FieldWrap>
                        <FieldWrap label="Company Address" icon={MapPin}>
                            <TextInput icon={MapPin} placeholder="123 Victoria Island, Lagos" value={form.address} onChange={set("address")} data-testid="brand-address" />
                        </FieldWrap>
                        <FieldWrap label="Company Size" icon={User}>
                            <NativeSelect icon={User} value={form.companySize} onChange={set("companySize")} placeholder="Select company size">
                                {COMPANY_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                            </NativeSelect>
                        </FieldWrap>
                    </motion.div>
                )}
                {step === 2 && (
                    <motion.div key="b2" variants={SLIDE} initial="hidden" animate="visible" exit="exit" className="grid gap-4">
                        <div className="rounded-xl bg-primary-app/10 border border-primary-app/25 p-3.5 mb-1">
                            <p className="text-app-2 text-xs leading-relaxed">
                                Please provide details of the <span className="text-app font-semibold">authorised representative</span> registering on behalf of this company.
                            </p>
                        </div>
                        <FieldWrap label="Full Name" icon={User}>
                            <TextInput icon={User} placeholder="John Adeyemi" value={form.contactName} onChange={set("contactName")} data-testid="brand-contact-name" />
                        </FieldWrap>
                        <div className="grid grid-cols-2 gap-3">
                            <FieldWrap label="Email" icon={Mail}>
                                <TextInput icon={Mail} type="email" placeholder="john@co.com" value={form.contactEmail} onChange={set("contactEmail")} />
                            </FieldWrap>
                            <FieldWrap label="Phone" icon={Phone}>
                                <TextInput icon={Phone} type="tel" placeholder="0801 234 5678" value={form.contactPhone} onChange={set("contactPhone")} />
                            </FieldWrap>
                        </div>
                        <FieldWrap label="Role / Designation" icon={Briefcase}>
                            <TextInput icon={Briefcase} placeholder="Marketing Director" value={form.contactRole} onChange={set("contactRole")} data-testid="brand-contact-role" />
                        </FieldWrap>
                        <FieldWrap label="Government-Issued ID Type" icon={CreditCard}>
                            <NativeSelect icon={CreditCard} value={form.idType} onChange={set("idType")} placeholder="Select ID type">
                                {ID_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </NativeSelect>
                        </FieldWrap>
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="mt-6">
                <PrimaryBtn onClick={next} loading={loading}>
                    {step < BRAND_STEPS.length - 1
                        ? <><span>Continue</span><ArrowRight className="h-4 w-4" /></>
                        : <><span>Submit Application</span><Check className="h-4 w-4" /></>}
                </PrimaryBtn>
            </div>
        </motion.div>
    );
}

// ─── Success ──────────────────────────────────────────────────────────────────

function SuccessView({ type, email, onDone }) {
    return (
        <motion.div key="success" variants={SLIDE} initial="hidden" animate="visible" exit="exit"
            className="flex flex-col items-center text-center gap-6 py-6">
            <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.1 }}
                className="h-20 w-20 rounded-full bg-accent-app/10 border-2 border-accent-app/30 flex items-center justify-center">
                <Check className="h-9 w-9 text-accent-app" strokeWidth={2.5} />
            </motion.div>
            <div>
                <h3 className="font-heading text-2xl font-bold tracking-tight text-app mb-2">
                    {type === "creator" ? "Application submitted!" : "Application submitted!"}
                </h3>
                <p className="text-app-2 text-sm leading-relaxed max-w-xs mx-auto mb-3">
                    {type === "creator"
                        ? "Your creator account is being reviewed. We'll be in touch within 24 hours."
                        : "Your brand application is under review. Our team will reach out within 24 hours."}
                </p>
                {email && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-app/10 border border-accent-app/20">
                        <Mail className="h-3 w-3 text-accent-app" />
                        <span className="text-accent-app text-xs font-medium">Confirmation email sent to {email}</span>
                    </div>
                )}
            </div>
            <div className="w-full max-w-xs">
                <PrimaryBtn onClick={onDone}>Go to Dashboard <ArrowRight className="h-4 w-4" /></PrimaryBtn>
            </div>
        </motion.div>
    );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

const ACTIVE_FORM_VIEWS = new Set(["creator", "brand", "creator-entry", "brand-entry"]);

export default function AuthModal() {
    const { isOpen, initialView, closeAuth, loginCreator, loginBrand } = useAuthModal();
    const navigate = useNavigate();
    const [view, setView]                   = useState("welcome");
    const [prevEntry, setPrevEntry]         = useState("welcome");
    const [showConfirm, setShowConfirm]     = useState(false);
    const [entryEmail, setEntryEmail]       = useState("");
    const [googleData, setGoogleData]       = useState(null);
    const [signupSuccessMsg, setSignupMsg]  = useState("");

    useEffect(() => {
        if (isOpen) {
            setView(initialView);
            setSignupMsg("");
            setShowConfirm(false);
            if (initialView === "creator-entry") setPrevEntry("creator-entry");
            else if (initialView === "brand-entry") setPrevEntry("brand-entry");
            else setPrevEntry("welcome");
        }
    }, [isOpen, initialView]);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [isOpen]);

    const isActiveForm = ACTIVE_FORM_VIEWS.has(view);

    const handleRequestClose = () => {
        if (isActiveForm) { setShowConfirm(true); return; }
        closeAuth();
    };

    const handleCancelAndGoHome = () => {
        setShowConfirm(false);
        closeAuth();
        navigate("/");
    };

    const handleLoginSuccess = (type, email, userData) => {
        if (type === "creator") loginCreator(userData || { email });
        else loginBrand(userData || { email });
        closeAuth();
        navigate(type === "brand" ? "/dashboard/brand" : "/dashboard/creator");
    };

    const handleSuccess = (type, email) => {
        // Signup complete — route to login with a success notice
        setSignupMsg("Account created! Please log in to continue.");
        setView("login");
    };

    if (!isOpen) return null;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="auth-overlay"
                    variants={OVERLAY_VARIANTS}
                    initial="hidden" animate="visible" exit="exit"
                    transition={{ duration: 0.25 }}
                    className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
                    style={{ backgroundColor: "var(--ui-overlay-bg)", backdropFilter: "blur(12px)" }}
                    onClick={(e) => { if (e.target === e.currentTarget) handleRequestClose(); }}
                    data-testid="auth-modal-overlay"
                >
                    <motion.div
                        key="auth-card"
                        variants={CARD_VARIANTS}
                        initial="hidden" animate="visible" exit="exit"
                        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-app shadow-[0_32px_80px_-16px_rgba(0,0,0,0.7)]"
                        style={{ background: "var(--ui-card-bg)" }}
                        data-testid="auth-modal"
                    >
                        {/* Ambient glows */}
                        <div className="absolute top-0 right-0 w-56 h-56 rounded-full blur-[80px] opacity-20 pointer-events-none" style={{ background: "var(--brand-accent)" }} />
                        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full blur-[80px] opacity-15 pointer-events-none" style={{ background: "var(--brand-primary)" }} />

                        {/* Header */}
                        <div className="relative flex items-center justify-between px-6 pt-5 pb-0">
                            <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-lg bg-accent-app flex items-center justify-center">
                                    <span className="text-on-accent font-black text-[10px]">VP</span>
                                </div>
                                <span className="font-heading font-bold text-app text-sm tracking-tight">ViewPay Africa</span>
                            </div>
                            <button onClick={handleRequestClose}
                                className="h-8 w-8 rounded-full bg-app-2/40 hover:bg-app-2/40 flex items-center justify-center text-app-3 hover:text-app transition-all"
                                data-testid="auth-close-btn">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="relative px-6 py-6">
                            <AnimatePresence mode="wait">
                                {view === "welcome"        && <WelcomeView onLogin={() => setView("login")} onSignup={() => setView("signup-type")} />}
                                {view === "login"          && <LoginView onBack={() => setView(prevEntry)} onSignup={() => setView("signup-type")} onSuccess={handleLoginSuccess} signupSuccessMsg={signupSuccessMsg} />}
                                {view === "signup-type"    && <SignupTypeView onBack={() => setView("welcome")} onCreator={() => { setPrevEntry("creator-entry"); setView("creator-entry"); }} onBrand={() => { setPrevEntry("brand-entry"); setView("brand-entry"); }} />}
                                {view === "creator-entry"  && (
                                    <AuthEntryView
                                        type="creator"
                                        onBack={() => setView("signup-type")}
                                        onLogin={() => { setPrevEntry("creator-entry"); setView("login"); }}
                                        onContinue={(email) => { setEntryEmail(email); setGoogleData(null); setView("creator"); }}
                                        onGoogleSuccess={(data) => { setEntryEmail(data.email); setGoogleData(data); setView("creator"); }}
                                        onGoogleLogin={handleLoginSuccess}
                                    />
                                )}
                                {view === "brand-entry"    && (
                                    <AuthEntryView
                                        type="brand"
                                        onBack={() => setView("signup-type")}
                                        onLogin={() => { setPrevEntry("brand-entry"); setView("login"); }}
                                        onContinue={(email) => { setEntryEmail(email); setGoogleData(null); setView("brand"); }}
                                        onGoogleSuccess={(data) => { setEntryEmail(data.email); setGoogleData(data); setView("brand"); }}
                                        onGoogleLogin={handleLoginSuccess}
                                    />
                                )}
                                {view === "creator"        && <CreatorSignupView onBack={() => setView("creator-entry")} onSuccess={handleSuccess} prefillEmail={entryEmail} googleData={googleData} />}
                                {view === "brand"          && <BrandSignupView onBack={() => setView("brand-entry")} onSuccess={handleSuccess} prefillEmail={entryEmail} googleData={googleData} />}
                            </AnimatePresence>
                        </div>

                        {/* Close confirmation overlay */}
                        <AnimatePresence>
                            {showConfirm && (
                                <CloseConfirmOverlay
                                    onContinue={() => setShowConfirm(false)}
                                    onCancel={handleCancelAndGoHome}
                                />
                            )}
                        </AnimatePresence>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
}
