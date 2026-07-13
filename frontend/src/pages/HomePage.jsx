import { AnimatePresence, motion } from "framer-motion";
import { useMode } from "../contexts/ModeContext";
import AigocyHero from "../components/sections/AigocyHero";
import PartnerMarquee from "../components/sections/PartnerMarquee";
import ViewlyScoreShowcase from "../components/sections/ViewlyScoreShowcase";
import VerifiedVsFakeReach from "../components/sections/VerifiedVsFakeReach";
import DashboardPreview from "../components/sections/DashboardPreview";
import EarningsCalculatorV2 from "../components/sections/EarningsCalculatorV2";
import CreatorProcess from "../components/sections/CreatorProcess";
import BrandServices from "../components/sections/BrandServices";
import BrandProcess from "../components/sections/BrandProcess";
import BrandComparisonV2 from "../components/sections/BrandComparisonV2";
import Testimonials from "../components/sections/Testimonials";
import FinalCTAV2 from "../components/sections/FinalCTAV2";

const PANEL_TRANSITION = { duration: 0.5, ease: [0.16, 1, 0.3, 1] };
const PANEL_INITIAL = { opacity: 0, y: 16 };
const PANEL_ANIMATE = { opacity: 1, y: 0 };
const PANEL_EXIT = { opacity: 0, y: -16 };

export default function HomePage() {
    const { mode } = useMode();

    return (
        <div data-testid="home-page">
            <AigocyHero />
            <PartnerMarquee
                title={
                    mode === "brand"
                        ? "Trusted by brands across Nigeria"
                        : "Earn from campaigns by these Nigerian brands"
                }
            />

            {/* PRD v2.0 — the Viewly Score is the "growth engine" */}
            <ViewlyScoreShowcase />

            {/* PRD v2.0 — Verified vs Fake reach comparison */}
            <VerifiedVsFakeReach />

            <EarningsCalculatorV2 />

            {/* PRD v2.0 — Dashboard-grade UI preview */}
            <DashboardPreview />

            {/* Mode-specific deep section */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={mode}
                    initial={PANEL_INITIAL}
                    animate={PANEL_ANIMATE}
                    exit={PANEL_EXIT}
                    transition={PANEL_TRANSITION}
                    data-testid={`home-mode-panel-${mode}`}
                >
                    {mode === "brand" ? (
                        <>
                            <BrandServices />
                            <BrandProcess />
                            <BrandComparisonV2 />
                        </>
                    ) : (
                        <CreatorProcess />
                    )}
                </motion.div>
            </AnimatePresence>

            <Testimonials />
            <FinalCTAV2 />
        </div>
    );
}
