import { motion } from "framer-motion";
import { Sparkles, Briefcase } from "lucide-react";
import { useMode } from "../contexts/ModeContext";

const SPRING = { type: "spring", stiffness: 380, damping: 30 };

export default function ModeSwitch({ size = "md", className = "" }) {
    const { mode, setMode } = useMode();

    const sizes = {
        sm: { pad: "p-1", btn: "px-3 py-1.5 text-[11px]", icon: "h-3 w-3" },
        md: { pad: "p-1.5", btn: "px-4 py-2 text-xs", icon: "h-3.5 w-3.5" },
        lg: { pad: "p-2", btn: "px-6 py-3 text-sm", icon: "h-4 w-4" },
    }[size];

    const items = [
        { id: "creator", label: "Creator", Icon: Sparkles, bg: "#ccff00", text: "#03140c", dimBg: "rgba(204,255,0,0.12)", dimText: "#99bf00" },
        { id: "brand",   label: "Brand",   Icon: Briefcase, bg: "#e85d2f", text: "#ffffff", dimBg: "rgba(232,93,47,0.12)", dimText: "#e85d2f" },
    ];

    return (
        <div
            data-testid="mode-switch"
            className={`relative inline-flex items-center rounded-full glass border border-app ${sizes.pad} ${className}`}
        >
            {items.map((it) => {
                const active = mode === it.id;
                const Icon = it.Icon;
                return (
                    <button
                        key={it.id}
                        type="button"
                        onClick={() => setMode(it.id)}
                        data-testid={`mode-switch-${it.id}`}
                        aria-pressed={active}
                        style={{ color: active ? it.text : it.dimText }}
                        className={`relative z-10 inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-[0.18em] transition-colors ${sizes.btn}`}
                    >
                        <motion.span
                            className="absolute inset-0 -z-10 rounded-full"
                            animate={{
                                background: active ? it.bg : it.dimBg,
                                opacity: 1,
                            }}
                            transition={SPRING}
                        />
                        <Icon className={sizes.icon} />
                        <span className="whitespace-nowrap">{it.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
