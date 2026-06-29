import { motion } from "framer-motion";
import { revealVariants } from "./constants";

const GROUPS = [
    {
        label: "Vegetables",
        items: [
            { e: "🧄", l: "Garlic" },
            { e: "🧅", l: "Onion" },
            { e: "🌶️", l: "Chili Padi" },
            { e: "🥒", l: "Bitter Gourd" },
            { e: "🥬", l: "Bok Choy" },
            { e: "🌿", l: "Coriander" },
        ],
    },
    {
        label: "Proteins",
        items: [
            { e: "🦆", l: "Raw Duck" },
            { e: "🐑", l: "Mutton" },
            { e: "🥩", l: "Beef Shank" },
            { e: "🍗", l: "Minced Chicken" },
            { e: "🥚", l: "Salted Egg" },
            { e: "🧈", l: "Fermented Beancurd" },
        ],
    },
    {
        label: "Seafood",
        items: [
            { e: "🦀", l: "Crab" },
            { e: "🦐", l: "Tiger Prawn" },
            { e: "🐟", l: "Whole Pomfret" },
            { e: "🦑", l: "Squid" },
            { e: "🦞", l: "Lobster" },
            { e: "🌊", l: "Dried Shrimp" },
        ],
    },
    {
        label: "Soup Ingredients",
        items: [
            { e: "🪷", l: "Lotus Root" },
            { e: "🌿", l: "Watercress" },
            { e: "🍲", l: "Miso Paste" },
            { e: "🌰", l: "Bak Kut Teh" },
            { e: "🍯", l: "Red Dates" },
            { e: "🟤", l: "Dried Mushroom" },
        ],
    },
];

export default function AsianKitchens() {
    return (
        <section
            id="asian-kitchens"
            data-testid="asian-kitchens-section"
            className="py-24 md:py-32 bg-brand-cream"
        >
            <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                <motion.div
                    {...revealVariants}
                    className="lg:col-span-5 lg:sticky lg:top-28"
                >
                    <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                        Made for Asian kitchens
                    </p>
                    <h2 className="font-serif text-4xl md:text-5xl lg:text-[56px] leading-[1.05] tracking-tight text-brand-ink mt-4 text-balance">
                        It actually knows
                        <br />
                        <span className="italic text-brand-sage">your pantry.</span>
                    </h2>
                    <p className="text-lg text-brand-gray leading-relaxed mt-7 max-w-md">
                        Most recipe apps assume your kitchen looks like a Brooklyn loft. Ours
                        assumes you have{" "}
                        <span className="text-brand-ink font-medium">
                            chicken rice paste, sichuan mala, curry paste, fermented beancurd,
                            light & dark soy, sesame oil, dried shrimp, dry mushrooms, red dates
                        </span>{" "}
                        — and works around it.
                    </p>
                    <div className="mt-7 flex flex-col gap-3">
                        <div className="flex items-start gap-3">
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-terracotta flex-shrink-0" />
                            <p className="text-sm text-brand-gray">
                                <span className="font-semibold text-brand-ink">Halal?</span> It won&apos;t
                                suggest pork or shaoxing.
                            </p>
                        </div>
                        <div className="flex items-start gap-3">
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-sage flex-shrink-0" />
                            <p className="text-sm text-brand-gray">
                                <span className="font-semibold text-brand-ink">Vegetarian?</span> No fish
                                sauce or chicken stock sneaks in.
                            </p>
                        </div>
                        <div className="flex items-start gap-3">
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-mustard flex-shrink-0" />
                            <p className="text-sm text-brand-gray">
                                <span className="font-semibold text-brand-ink">No-carb?</span> Rice and
                                noodles silently disappear.
                            </p>
                        </div>
                    </div>

                    <div className="mt-9 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white border border-brand-border">
                        <span className="text-xs uppercase tracking-wider text-brand-gray font-semibold">
                            Cuisines covered
                        </span>
                        <span className="text-xs font-medium text-brand-ink">
                            Cantonese · Sichuan · Teochew · Hainanese · Nyonya
                        </span>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.6 }}
                    data-testid="ingredient-pill-grid"
                    className="lg:col-span-7 space-y-7"
                >
                    {GROUPS.map((g, gi) => (
                        <motion.div
                            key={g.label}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-60px" }}
                            transition={{ duration: 0.5, delay: gi * 0.08 }}
                        >
                            <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gray2 font-semibold mb-3">
                                {g.label}
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                                {g.items.map((it) => (
                                    <span
                                        key={it.l}
                                        data-testid={`pill-${it.l.toLowerCase().replace(/\s+/g, "-")}`}
                                        className="inline-flex items-center gap-2 bg-white border border-brand-border rounded-full px-4 py-2.5 text-sm font-medium text-brand-ink shadow-[0_2px_6px_rgba(0,0,0,0.03)] hover:border-brand-terracotta hover:shadow-[0_6px_18px_rgba(224,122,95,0.18)] hover:-translate-y-0.5 transition-all cursor-default"
                                    >
                                        <span className="text-base leading-none">{it.e}</span>
                                        <span>{it.l}</span>
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
