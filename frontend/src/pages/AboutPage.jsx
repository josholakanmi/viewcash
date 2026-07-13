import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles } from "lucide-react";
import CityTime from "../components/CityTime";
import AboutStats from "../components/sections/AboutStats";
import AboutValues from "../components/sections/AboutValues";
import { useMode } from "../contexts/ModeContext";

const HEADLINE_INITIAL = { opacity: 0, y: 30 };
const HEADLINE_SHOWN = { opacity: 1, y: 0 };
const HEADLINE_TRANSITION = { duration: 0.7 };

function AboutHeader() {
    return (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-app">
                <Sparkles className="h-3.5 w-3.5 text-accent-app" />
                <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-app">
                    About Viewly Africa
                </span>
            </div>
            <CityTime />
        </div>
    );
}

function AboutHero() {
    return (
        <div className="grid lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8">
                <motion.h1
                    initial={HEADLINE_INITIAL}
                    animate={HEADLINE_SHOWN}
                    transition={HEADLINE_TRANSITION}
                    className="font-heading text-5xl md:text-6xl lg:text-8xl font-extrabold tracking-tighter text-app text-balance"
                >
                    Built in Lagos.
                    <br />
                    Built for{" "}
                    <em className="not-italic font-display text-accent-app text-glow-accent">
                        Africa.
                    </em>
                </motion.h1>
            </div>
            <div className="lg:col-span-4">
                <p className="text-app-2 leading-relaxed">
                    Viewly Africa is what happens when you stop waiting for
                    Silicon Valley to solve Africa's creator economy — and build
                    the solution yourself. Nigerian creators have been making
                    viral content for years. The money went everywhere except
                    Nigerian bank accounts.{" "}
                    <span className="text-app font-semibold">
                        We're fixing that. Permanently.
                    </span>
                </p>
            </div>
        </div>
    );
}

function LagosBanner() {
    return (
        <div className="mt-12 relative rounded-[2rem] overflow-hidden border border-app h-72 md:h-96">
            <img
                src="https://images.pexels.com/photos/36602313/pexels-photo-36602313.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                alt="Lagos skyline"
                className="absolute inset-0 w-full h-full object-cover"
            />
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "linear-gradient(to top right, var(--bg-main), color-mix(in srgb, var(--bg-main) 60%, transparent), transparent)",
                }}
            />
            <div className="absolute bottom-8 left-8 right-8">
                <div className="font-heading text-2xl md:text-4xl font-extrabold text-app tracking-tight max-w-2xl">
                    Lagos. The pulse of Africa's creator economy.
                </div>
                <div className="mt-2 font-mono text-xs uppercase tracking-[0.25em] text-accent-app">
                    Headquartered · Yosh Digitals · Nigeria
                </div>
            </div>
        </div>
    );
}

function ParentCompanyStrip() {
    return (
        <div className="mt-6 rounded-3xl bg-app-2 border border-app p-7 md:p-8 grid md:grid-cols-12 items-center gap-6">
            <div className="md:col-span-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-app-3">
                    Parent Company
                </div>
                <div className="mt-1 font-heading text-2xl font-extrabold text-app">
                    Yosh Digitals
                </div>
            </div>
            <div className="md:col-span-9 text-sm text-app-2 leading-relaxed">
                Lagos-based digital media and technology company with deep roots
                in Nigeria's content and brand marketing ecosystem. Viewly
                Africa is Yosh Digitals' flagship product venture — built on
                existing brand relationships, creator networks, and
                understanding of what Nigerian digital audiences actually
                respond to.
            </div>
        </div>
    );
}

function AboutContactBanner({ isBrand }) {
    return (
        <div
            className="mt-16 rounded-[2rem] border border-app p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            style={{
                background:
                    "linear-gradient(135deg, color-mix(in srgb, var(--brand-primary) 12%, transparent), transparent)",
            }}
        >
            <div>
                <h3 className="font-heading text-3xl md:text-4xl font-extrabold text-app tracking-tighter text-balance">
                    We're building the{" "}
                    <em className="not-italic font-display text-accent-app">
                        African creator stack.
                    </em>
                </h3>
                <p className="mt-2 text-app-2 max-w-xl">
                    {isBrand
                        ? "If that matches your brand's vision — let's launch something together."
                        : "If that sounds like something you want to be part of — as a creator, a brand, an investor, or a team member — let's talk."}
                </p>
            </div>
            <Link
                to="/contact"
                data-testid="about-contact-cta"
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-accent-app text-on-accent font-bold text-sm hover:bg-accent-app-hover transition-all hover:scale-[1.02] accent-glow shrink-0"
            >
                Get in Touch
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
            </Link>
        </div>
    );
}

export default function AboutPage() {
    const { isBrand } = useMode();
    return (
        <div data-testid="about-page" className="pt-32 md:pt-40 pb-20">
            <section className="mx-auto max-w-7xl px-6 md:px-10">
                <AboutHeader />
                <AboutHero />
                <LagosBanner />
                <AboutStats />
                <ParentCompanyStrip />
            </section>

            <AboutValues />

            <section className="mx-auto max-w-7xl px-6 md:px-10">
                <AboutContactBanner isBrand={isBrand} />
            </section>
        </div>
    );
}
