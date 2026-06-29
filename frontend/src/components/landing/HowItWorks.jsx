import { motion } from "framer-motion";
import PhoneMockup from "./PhoneMockup";
import { revealVariants } from "./constants";

const STEPS = [
    {
        n: "01",
        title: "Pick what's in your kitchen.",
        body: "Tap ingredients from the bento grid — Vegetables, Proteins, Seafood, Dry & Pantry, Canned, Soup Ingredients. Or just type your own.",
        variant: "home",
    },
    {
        n: "02",
        title: "Choose any restrictions.",
        body: "Halal, vegetarian, no-carb, gluten-free — pick zero or many. We won't sneak shaoxing wine into a halal kitchen. Promise.",
        variant: "diet",
    },
    {
        n: "03",
        title: "AI Meals Planner curates the menu.",
        body: "Three mains + a soup, each with an AI-generated photo, prep & cook time, difficulty, and a full step-by-step recipe.",
        variant: "results",
    },
    {
        n: "04",
        title: "One-tap shopping list.",
        body: "Missing ingredients, deduped across the whole week, with a progress bar. Share to your family chat in one tap.",
        variant: "shopping",
    },
];

export default function HowItWorks() {
    return (
        <section
            id="how-it-works"
            data-testid="how-it-works-section"
            className="py-24 md:py-32 bg-white"
        >
            <div className="max-w-7xl mx-auto px-6 md:px-10">
                <motion.div {...revealVariants} className="max-w-2xl mb-20 md:mb-28">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                        How it works
                    </p>
                    <h2 className="font-serif text-4xl md:text-5xl lg:text-[56px] leading-[1.05] tracking-tight text-brand-ink mt-4 text-balance">
                        Four taps from
                        <br />
                        <span className="italic text-brand-terracotta">fridge to plate.</span>
                    </h2>
                </motion.div>

                <div className="space-y-28 md:space-y-36">
                    {STEPS.map((s, i) => {
                        const reverse = i % 2 === 1;
                        return (
                            <div
                                key={s.n}
                                data-testid={`step-${i + 1}`}
                                className={`grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center ${
                                    reverse ? "lg:[&>*:first-child]:order-2" : ""
                                }`}
                            >
                                <motion.div
                                    initial={{ opacity: 0, x: reverse ? 40 : -40 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, margin: "-80px" }}
                                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                                    className="lg:col-span-6 flex justify-center relative"
                                >
                                    {/* Stage halo */}
                                    <div
                                        aria-hidden
                                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                                    >
                                        <div className="w-[340px] h-[340px] md:w-[420px] md:h-[420px] rounded-full bg-brand-tint/40 blur-3xl" />
                                    </div>
                                    <div className="relative">
                                        <PhoneMockup variant={s.variant} />
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-80px" }}
                                    transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                                    className="lg:col-span-6 relative"
                                >
                                    <span
                                        aria-hidden
                                        className="font-serif text-[120px] md:text-[160px] leading-none text-brand-sage/10 absolute -top-8 -left-2 pointer-events-none select-none"
                                    >
                                        {s.n}
                                    </span>
                                    <div className="relative">
                                        <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                                            Step {s.n}
                                        </p>
                                        <h3 className="font-serif text-3xl md:text-[40px] leading-[1.1] tracking-tight text-brand-ink mt-3 text-balance">
                                            {s.title}
                                        </h3>
                                        <p className="text-lg text-brand-gray leading-relaxed mt-5 max-w-md">
                                            {s.body}
                                        </p>
                                    </div>
                                </motion.div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
