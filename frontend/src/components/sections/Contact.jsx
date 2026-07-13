import { useState } from "react";
import { Mail, MapPin, Building, Briefcase } from "lucide-react";

const ROLES = [
    "Creator looking to earn",
    "Brand wanting to advertise",
    "Investor / VC",
    "Agency / Partner",
    "Press / Media",
    "Job applicant",
];

const INFO = [
    { id: "general", icon: Mail, label: "General", value: "hello@viewlyafrica.com" },
    { id: "brands", icon: Briefcase, label: "Brands", value: "brands@viewlyafrica.com" },
    { id: "investors", icon: Building, label: "Investors", value: "invest@viewlyafrica.com" },
    { id: "hq", icon: MapPin, label: "HQ", value: "Lagos, Nigeria · West Africa" },
];

const inputCls =
    "px-4 py-3 rounded-xl bg-app-2 border border-app text-app placeholder:text-app-3 text-sm focus:outline-none focus:border-app-strong transition-colors";

function InfoRow({ icon: Icon, label, value }) {
    return (
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-surface border border-app hover:border-app-strong transition-colors">
            <div className="h-9 w-9 rounded-xl bg-app-2 grid place-items-center">
                <Icon className="h-4 w-4 text-accent-app" />
            </div>
            <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-app-3">
                    {label}
                </div>
                <div className="text-sm text-app">{value}</div>
            </div>
        </div>
    );
}

export default function Contact() {
    const [form, setForm] = useState({
        first: "",
        last: "",
        email: "",
        role: ROLES[0],
        message: "",
    });
    const [sent, setSent] = useState(false);

    const onChange = (key) => (e) =>
        setForm((f) => ({ ...f, [key]: e.target.value }));

    const onSubmit = (e) => {
        e.preventDefault();
        setSent(true);
        setTimeout(() => setSent(false), 4000);
    };

    return (
        <div className="lg:sticky lg:top-32">
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-app">
                Get in touch
            </span>
            <h3 className="mt-4 font-heading text-3xl md:text-4xl font-extrabold tracking-tight text-app">
                Let's talk.
            </h3>
            <p className="mt-3 text-app-2 text-sm leading-relaxed">
                Creators, brands, investors — we respond to serious enquiries
                within 24 hours.
            </p>

            <div className="mt-6 space-y-3">
                {INFO.map((it) => (
                    <InfoRow
                        key={it.id}
                        icon={it.icon}
                        label={it.label}
                        value={it.value}
                    />
                ))}
            </div>

            <form
                onSubmit={onSubmit}
                className="mt-7 glass-strong rounded-3xl p-6 border border-app"
                data-testid="contact-form"
            >
                <div className="grid grid-cols-2 gap-3">
                    <input
                        type="text"
                        placeholder="First name"
                        value={form.first}
                        onChange={onChange("first")}
                        data-testid="contact-first"
                        className={inputCls}
                    />
                    <input
                        type="text"
                        placeholder="Last name"
                        value={form.last}
                        onChange={onChange("last")}
                        data-testid="contact-last"
                        className={inputCls}
                    />
                </div>
                <input
                    type="email"
                    placeholder="Email address"
                    value={form.email}
                    onChange={onChange("email")}
                    required
                    data-testid="contact-email"
                    className={`mt-3 w-full ${inputCls}`}
                />
                <select
                    value={form.role}
                    onChange={onChange("role")}
                    data-testid="contact-role"
                    className={`mt-3 w-full ${inputCls}`}
                >
                    {ROLES.map((r) => (
                        <option key={r}>{r}</option>
                    ))}
                </select>
                <textarea
                    rows={3}
                    placeholder="Your message…"
                    value={form.message}
                    onChange={onChange("message")}
                    data-testid="contact-message"
                    className={`mt-3 w-full resize-none ${inputCls}`}
                />
                <button
                    type="submit"
                    data-testid="contact-submit"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-accent-app text-on-accent font-bold text-sm hover:bg-accent-app-hover transition-all hover:scale-[1.02]"
                >
                    {sent ? "✓ Message sent" : "Send Message"}
                </button>
            </form>
        </div>
    );
}
