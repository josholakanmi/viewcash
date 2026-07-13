import FAQ from "../components/sections/FAQ";
import Contact from "../components/sections/Contact";
import CityTime from "../components/CityTime";
import { Sparkles } from "lucide-react";

export default function ContactPage() {
    return (
        <div data-testid="contact-page" className="pt-32 md:pt-40 pb-20">
            <section className="mx-auto max-w-7xl px-6 md:px-10">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-app">
                        <Sparkles className="h-3.5 w-3.5 text-accent-app" />
                        <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-app">
                            Contact Viewly Africa
                        </span>
                    </div>
                    <CityTime />
                </div>

                <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter text-app text-balance max-w-3xl">
                    Let's build the African{" "}
                    <em className="not-italic font-display text-accent-app text-glow-accent">
                        creator stack.
                    </em>
                </h1>
                <p className="mt-5 text-app-2 text-base md:text-lg leading-relaxed max-w-2xl">
                    Whether you're a creator ready to earn, a brand with a
                    campaign, or an investor — we want to hear from you. We
                    respond to all serious enquiries within 24 hours.
                </p>

                <div className="mt-14 grid lg:grid-cols-12 gap-10 lg:gap-16">
                    <div className="lg:col-span-7">
                        <FAQ />
                    </div>
                    <div className="lg:col-span-5">
                        <Contact />
                    </div>
                </div>
            </section>
        </div>
    );
}
