import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { revealVariants } from "./constants";

const TESTIMONIALS = [
    {
        quote:
            "I open this before grocery shopping on Saturdays. Saves us at least 45 minutes of arguing about what to cook.",
        name: "Adeline",
        meta: "Mum of two · Yishun",
    },
    {
        quote:
            "The vegetarian rule actually respects no-stock. Finally an app that doesn't sneak chicken stock into a 'vegetarian' soup.",
        name: "Wei Ming",
        meta: "Home cook · Toa Payoh",
    },
    {
        quote:
            "My mother-in-law approved the lotus root soup. That's the highest review there is.",
        name: "Faisal",
        meta: "Halal kitchen · Tampines",
    },
];

export default function Testimonials() {
    return (
        <section
            data-testid="testimonials-section"
            className="py-24 md:py-32 bg-brand-tint/30"
        >
            <div className="max-w-7xl mx-auto px-6 md:px-10">
                <motion.div {...revealVariants} className="max-w-2xl mb-14 md:mb-16">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                        From early kitchens
                    </p>
                    <h2 className="font-serif text-4xl md:text-5xl lg:text-[52px] leading-[1.05] tracking-tight text-brand-ink mt-4">
                        What home cooks are saying.
                    </h2>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                    {TESTIMONIALS.map((t, i) => (
                        <motion.figure
                            key={t.name}
                            data-testid={`testimonial-card-${i + 1}`}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-60px" }}
                            transition={{ duration: 0.5, delay: i * 0.08 }}
                            className="bg-white rounded-[28px] p-7 md:p-8 border border-brand-tint shadow-[0_8px_22px_rgba(0,0,0,0.04)] flex flex-col gap-5"
                        >
                            <div className="flex gap-0.5" aria-label="5 stars">
                                {[0, 1, 2, 3, 4].map((s) => (
                                    <Star
                                        key={s}
                                        className="w-4 h-4"
                                        style={{ fill: "#F4A261", color: "#F4A261" }}
                                    />
                                ))}
                            </div>
                            <blockquote className="font-serif text-xl md:text-[22px] leading-snug text-brand-ink">
                                &ldquo;{t.quote}&rdquo;
                            </blockquote>
                            <figcaption className="mt-auto pt-3 border-t border-brand-border">
                                <p className="font-semibold text-sm text-brand-ink">{t.name}</p>
                                <p className="text-xs text-brand-gray mt-0.5">{t.meta}</p>
                            </figcaption>
                        </motion.figure>
                    ))}
                </div>

                <p className="text-xs text-brand-gray2 mt-10 italic">
                    Placeholder quotes — to be replaced with real beta-tester feedback.
                </p>
            </div>
        </section>
    );
}
