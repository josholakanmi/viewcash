import { Link } from "react-router-dom";
import { useMode } from "../../contexts/ModeContext";
import ModeSwitch from "../ModeSwitch";
import FooterLinks from "./FooterLinks";
import FooterSocial from "./FooterSocial";
import FooterCopyright from "./FooterCopyright";

function FooterBrand({ isBrand }) {
    return (
        <div className="lg:col-span-4">
            <Link to="/" className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-2xl bg-accent-app grid place-items-center">
                    <span className="font-heading text-on-accent text-lg font-extrabold">
                        ₦
                    </span>
                </div>
                <div className="leading-none">
                    <div className="font-heading text-app text-base font-extrabold tracking-tight">
                        Viewly
                    </div>
                    <div className="font-mono text-[9px] text-accent-app tracking-[0.25em] uppercase">
                        Africa
                    </div>
                </div>
            </Link>
            <p className="mt-6 text-app-2 text-sm leading-relaxed max-w-sm">
                {isBrand
                    ? "Performance-only brand campaigns powered by real Nigerian creators. Pay only for verified views."
                    : "Nigeria's first performance-based creator monetisation platform. Built in Lagos by Yosh Digitals. Naira payments, Nigerian banks, real views."}
            </p>
            <div className="mt-6">
                <FooterSocial />
            </div>
            <div className="mt-6">
                <ModeSwitch size="sm" />
            </div>
        </div>
    );
}

function FooterWatermark() {
    return (
        <div className="mt-16 pt-10 border-t border-app">
            <div
                aria-hidden
                className="font-heading text-[18vw] leading-[0.8] font-extrabold tracking-tighter select-none"
                style={{
                    color:
                        "color-mix(in srgb, var(--brand-accent) 12%, transparent)",
                }}
            >
                Viewly
            </div>
        </div>
    );
}

export default function Footer() {
    const { isBrand } = useMode();
    return (
        <footer
            data-testid="site-footer"
            className="relative pt-20 pb-10 overflow-hidden bg-app-2"
        >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--brand-accent)]/40 to-transparent" />
            <div className="mx-auto max-w-7xl px-6 md:px-10">
                <div className="grid lg:grid-cols-12 gap-10">
                    <FooterBrand isBrand={isBrand} />
                    <FooterLinks />
                </div>
                <FooterWatermark />
                <FooterCopyright />
            </div>
        </footer>
    );
}
