import { motion } from "framer-motion";
import { revealVariants } from "./constants";

export default function Problem() {
    return (
        <section
            data-testid="problem-section"
            className="py-24 md:py-32 bg-brand-cream"
        >
            <div className="max-w-5xl mx-auto px-6 md:px-10 flex flex-col md:flex-row gap-7 md:gap-10 items-start">
                <motion.div
                    {...revealVariants}
                    className="w-1.5 h-24 md:h-40 bg-brand-sage rounded-full flex-shrink-0 mt-2"
                />
                <motion.p
                    data-testid="problem-text"
                    {...revealVariants}
                    className="font-serif text-[26px] sm:text-3xl md:text-4xl lg:text-[42px] leading-[1.3] text-brand-ink max-w-3xl text-balance"
                >
                    It&apos;s 6 p.m. You&apos;re tired. The fridge has eggs, half a cabbage, some
                    leftover prawns, and a packet of dry mushrooms.{" "}
                    <span className="text-brand-gray2">
                        You don&apos;t want delivery again. You also don&apos;t want to cook the same
                        chicken stir-fry for the fourth time this week.
                    </span>
                </motion.p>
            </div>
        </section>
    );
}
