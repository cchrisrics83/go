import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { APP_URL, revealVariants } from "./constants";

export default function FinalCTA() {
    return (
        <section
            data-testid="final-cta-section"
            className="relative py-28 md:py-36 bg-brand-terracotta overflow-hidden"
        >
            {/* Decorative dish blobs */}
            <div
                aria-hidden
                className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-brand-tint/30 blur-3xl"
            />
            <div
                aria-hidden
                className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-brand-mustard/20 blur-3xl"
            />

            <div className="relative max-w-4xl mx-auto px-6 md:px-10 text-center">
                <motion.p
                    {...revealVariants}
                    className="text-[11px] uppercase tracking-[0.3em] text-white/80 font-semibold"
                >
                    Free during beta
                </motion.p>
                <motion.h2
                    {...revealVariants}
                    className="font-serif text-5xl md:text-6xl lg:text-[80px] leading-[1.02] tracking-tight text-white mt-5 text-balance"
                >
                    Dinner is figured out.
                    <br />
                    <span className="italic text-brand-cream/95">Now go cook.</span>
                </motion.h2>
                <motion.p
                    {...revealVariants}
                    className="mt-7 text-lg md:text-xl text-white/85 max-w-xl mx-auto leading-relaxed"
                >
                    No signup, no install — try it in your browser. Open it on your phone for the
                    full mobile experience.
                </motion.p>

                <motion.div {...revealVariants} className="mt-10 flex justify-center">
                    <a
                        data-testid="final-cta-button"
                        href={APP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center justify-center gap-2.5 h-[62px] px-9 rounded-full bg-white text-brand-terracotta font-semibold text-[16px] shadow-[0_18px_40px_rgba(0,0,0,0.25)] hover:-translate-y-0.5 hover:shadow-[0_24px_50px_rgba(0,0,0,0.3)] transition-all"
                    >
                        Open the app
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </a>
                </motion.div>

                <p className="mt-6 text-xs uppercase tracking-[0.18em] text-white/60 font-medium">
                    Opens whatscooking-ai.preview.emergentagent.com
                </p>
            </div>
        </section>
    );
}
