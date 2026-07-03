import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronDown,
    Clock,
    Loader2,
    Soup as SoupIcon,
    Utensils,
    Check,
} from "lucide-react";

const DIFFICULTY_STYLES = {
    easy: "bg-brand-sage/10 text-brand-sage border-brand-sage/30",
    medium: "bg-brand-mustard/15 text-brand-mustard border-brand-mustard/40",
    hard: "bg-brand-terracotta/15 text-brand-terracotta border-brand-terracotta/40",
};

export default function DishCard({ dish, loadingImage }) {
    const [open, setOpen] = useState(false);
    const total = (dish.prep_minutes || 0) + (dish.cook_minutes || 0);
    const isSoup = dish.type === "soup";

    return (
        <motion.article
            data-testid={`dish-card-${dish.id}`}
            layout
            className="bg-white rounded-[24px] border border-brand-border overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_36px_rgba(0,0,0,0.08)] transition-shadow"
        >
            {/* Image / placeholder */}
            <div className="relative aspect-[16/10] bg-brand-tint/50 overflow-hidden">
                {dish.image ? (
                    <img
                        src={dish.image}
                        alt={dish.name}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        {loadingImage ? (
                            <div className="flex flex-col items-center text-brand-terracotta">
                                <Loader2 className="w-6 h-6 animate-spin" />
                                <span className="text-[10px] uppercase tracking-widest mt-2 font-semibold">
                                    Plating photo…
                                </span>
                            </div>
                        ) : (
                            <div className="text-6xl opacity-30">{isSoup ? "🍲" : "🍽️"}</div>
                        )}
                    </div>
                )}

                {/* Overlay tags */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                        className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full text-white ${
                            isSoup ? "bg-brand-sage" : "bg-brand-terracotta"
                        }`}
                    >
                        {isSoup ? "Soup" : "Main"}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider font-semibold bg-white/95 backdrop-blur px-2 py-1 rounded-full text-brand-ink">
                        {dish.cuisine}
                    </span>
                </div>
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-[11px] font-medium bg-white/95 backdrop-blur px-2.5 py-1.5 rounded-full text-brand-ink">
                    <Clock className="w-3 h-3" /> {total} min
                </div>
            </div>

            {/* Body */}
            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-xl md:text-[22px] leading-tight text-brand-ink">
                        {dish.name}
                    </h3>
                    <span
                        data-testid={`difficulty-${dish.id}`}
                        className={`shrink-0 text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-full border ${
                            DIFFICULTY_STYLES[dish.difficulty] || DIFFICULTY_STYLES.medium
                        }`}
                    >
                        {dish.difficulty}
                    </span>
                </div>

                <div className="mt-3 flex items-center gap-4 text-xs text-brand-gray">
                    <span className="inline-flex items-center gap-1">
                        <Utensils className="w-3 h-3" /> {dish.prep_minutes || 0} prep
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <SoupIcon className="w-3 h-3" /> {dish.cook_minutes || 0} cook
                    </span>
                </div>

                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    data-testid={`toggle-recipe-${dish.id}`}
                    aria-expanded={open}
                    className="mt-4 w-full inline-flex items-center justify-between px-4 py-2.5 rounded-full bg-brand-cream border border-brand-border text-sm font-medium text-brand-ink hover:border-brand-ink transition-colors"
                >
                    {open ? "Hide recipe" : "Show full recipe"}
                    <ChevronDown
                        className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
                    />
                </button>

                <AnimatePresence initial={false}>
                    {open && (
                        <motion.div
                            key="content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                        >
                            <div className="pt-5 space-y-5">
                                <div>
                                    <p className="text-[10px] uppercase tracking-widest text-brand-gray2 font-semibold">
                                        Ingredients
                                    </p>
                                    <ul className="mt-2 space-y-1.5">
                                        {(dish.ingredients || []).map((ing, i) => (
                                            <li
                                                key={`${ing.name}-${i}`}
                                                className="text-sm text-brand-ink flex items-start gap-2"
                                            >
                                                <span
                                                    className={`mt-1 w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center ${
                                                        ing.have
                                                            ? "bg-brand-sage/15 text-brand-sage"
                                                            : "bg-brand-terracotta/15 text-brand-terracotta"
                                                    }`}
                                                    title={ing.have ? "You have this" : "Need to buy"}
                                                >
                                                    {ing.have ? (
                                                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                                                    ) : (
                                                        <span className="text-[9px]">+</span>
                                                    )}
                                                </span>
                                                <span>
                                                    <span className="font-medium">
                                                        {ing.quantity ?? ""} {ing.unit ?? ""}
                                                    </span>{" "}
                                                    {ing.name}
                                                    {!ing.have && (
                                                        <span className="ml-1.5 text-[10px] uppercase tracking-wider text-brand-terracotta font-semibold">
                                                            (buy)
                                                        </span>
                                                    )}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div>
                                    <p className="text-[10px] uppercase tracking-widest text-brand-gray2 font-semibold">
                                        Instructions
                                    </p>
                                    <ol className="mt-2 space-y-2">
                                        {(dish.instructions || []).map((step, i) => (
                                            <li
                                                key={i}
                                                className="text-sm text-brand-ink flex gap-3 leading-relaxed"
                                            >
                                                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-ink text-white text-[11px] font-semibold flex items-center justify-center">
                                                    {i + 1}
                                                </span>
                                                <span className="pt-0.5">{step}</span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>

                                {dish.tips && (
                                    <div className="bg-brand-tint/50 rounded-2xl p-4 border border-brand-terracotta/20">
                                        <p className="text-[10px] uppercase tracking-widest text-brand-terracotta font-semibold">
                                            Chef&apos;s tip
                                        </p>
                                        <p className="text-sm text-brand-ink mt-1.5 italic">
                                            {dish.tips}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.article>
    );
}
