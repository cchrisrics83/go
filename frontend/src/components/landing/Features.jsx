import { motion } from "framer-motion";
import { Utensils, CalendarDays, ShoppingBasket, ArrowRight } from "lucide-react";
import { revealVariants } from "./constants";

const FEATURES = [
    {
        icon: Utensils,
        title: "Tonight's spread, decided.",
        body: "3 mains + 1 soup, balanced flavours and textures, ready in 30 seconds.",
        accent: "terracotta",
        anchor: "#how-it-works",
    },
    {
        icon: CalendarDays,
        title: "Plan the whole week.",
        body: "Five different dinners (Mon–Fri), one consolidated shopping run. Zero overlap.",
        accent: "sage",
        anchor: "#week-plan",
    },
    {
        icon: ShoppingBasket,
        title: "Smart shopping list.",
        body: "We only list what you don't have. Tap-tick at the supermarket. Share to the family chat.",
        accent: "mustard",
        anchor: "#week-plan",
    },
];

const accentColor = {
    terracotta: "bg-brand-tint text-brand-terracotta",
    sage: "bg-brand-sage/10 text-brand-sage",
    mustard: "bg-brand-mustard/15 text-brand-mustard",
};

export default function Features() {
    return (
        <section
            id="features"
            data-testid="features-section"
            className="py-24 md:py-32 bg-brand-cream"
        >
            <div className="max-w-7xl mx-auto px-6 md:px-10">
                <motion.div {...revealVariants} className="max-w-2xl mb-14 md:mb-20">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                        The promise
                    </p>
                    <h2 className="font-serif text-4xl md:text-5xl lg:text-[56px] leading-[1.05] tracking-tight text-brand-ink mt-4 text-balance">
                        Three things we get
                        <br />
                        <span className="italic text-brand-sage">obsessively right.</span>
                    </h2>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                    {FEATURES.map((f, idx) => {
                        const Icon = f.icon;
                        return (
                            <motion.a
                                key={f.title}
                                href={f.anchor}
                                data-testid={`feature-card-${idx + 1}`}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-80px" }}
                                transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                                className="group bg-white rounded-[28px] p-8 border border-brand-border/60 shadow-[0_8px_24px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.08)] transition-all duration-500 block"
                            >
                                <div className="flex items-start justify-between">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${accentColor[f.accent]}`}>
                                        <Icon className="w-5 h-5" strokeWidth={1.75} />
                                    </div>
                                    <span className="font-serif text-xl text-brand-gray2">
                                        0{idx + 1}
                                    </span>
                                </div>

                                <h3 className="font-serif text-2xl md:text-[26px] leading-tight text-brand-ink mt-8 tracking-tight">
                                    {f.title}
                                </h3>
                                <p className="text-base text-brand-gray leading-relaxed mt-3">
                                    {f.body}
                                </p>

                                <div className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink">
                                    See it
                                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                                </div>
                            </motion.a>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
