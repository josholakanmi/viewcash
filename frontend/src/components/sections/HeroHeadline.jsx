import { motion } from "framer-motion";

const HIDDEN = { opacity: 0, y: 30 };
const SHOWN = { opacity: 1, y: 0 };
const T_1 = { duration: 0.8, delay: 0.1 };
const T_2 = { duration: 0.8, delay: 0.25 };
const T_3 = { duration: 0.9, delay: 0.4 };
const T_UNDERLINE = { duration: 1.2, delay: 1.1 };
const PATH_HIDDEN = { pathLength: 0 };
const PATH_SHOWN = { pathLength: 1 };

/**
 * Editorial 3-line headline:
 *   line1 / line2 / preWord <accentWord>.
 * accentWord is rendered in display-serif italic with the wavy underline.
 */
export default function HeroHeadline({ line1, line2, preWord, accentWord, testId }) {
    return (
        <h1
            data-testid={testId}
            className="font-heading text-app text-[35px] leading-[1] sm:text-[48px] md:text-[58px] lg:text-[96px] font-extrabold tracking-tighter text-balance"
        >
            <motion.span
                initial={HIDDEN}
                animate={SHOWN}
                transition={T_1}
                className="block whitespace-nowrap"
            >
                {line1}
            </motion.span>
            <motion.span
                initial={HIDDEN}
                animate={SHOWN}
                transition={T_2}
                className="block whitespace-nowrap"
            >
                {line2}
            </motion.span>
            <motion.span
                initial={HIDDEN}
                animate={SHOWN}
                transition={T_3}
                className="block whitespace-nowrap"
            >
                <span className="text-app">{preWord}</span>
                <span className="relative inline-block">
                    <span className="relative z-10 font-display text-accent-app text-glow-accent">
                        {accentWord}
                    </span>
                    <svg
                        className="absolute -bottom-2 left-0 w-full"
                        viewBox="0 0 300 12"
                        fill="none"
                        aria-hidden
                    >
                        <motion.path
                            initial={PATH_HIDDEN}
                            animate={PATH_SHOWN}
                            transition={T_UNDERLINE}
                            d="M2 8 Q 75 2, 150 6 T 298 4"
                            stroke="var(--brand-accent)"
                            strokeWidth="4"
                            strokeLinecap="round"
                            fill="none"
                        />
                    </svg>
                </span>
            </motion.span>
        </h1>
    );
}
