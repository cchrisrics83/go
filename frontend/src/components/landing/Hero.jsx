import { motion } from "framer-motion";
import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";
import { APP_URL, HERO_IMAGE } from "./constants";
import PhoneMockup from "./PhoneMockup";

export default function Hero() {
    return (
        <section
            id="top"
            data-testid="hero-section"
            className="relative pt-28 md:pt-36 pb-16 md:pb-24 overflow-hidden"
        >
            {/* Decorative grain */}
            <div
                aria-hidden
                className="absolute inset-0 opacity-[0.04] pointer-events-none mix-blend-multiply"
                style={{
                    backgroundImage:
                        "radial-gradient(circle at 20% 10%, #2A4D3E 0px, transparent 1px), radial-gradient(circle at 80% 60%, #E07A5F 0px, transparent 1px)",
                    backgroundSize: "32px 32px, 28px 28px",
                }}
            />

            <div className="relative max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                {/* Left text column */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-6 relative z-10"
                >
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-tint/60 border border-brand-terracotta/20">
                        <Sparkles className="w-3.5 h-3.5 text-brand-terracotta" />
                        <span
                            data-testid="hero-eyebrow"
                            className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold"
                        >
                            Tonight&apos;s table
                        </span>
                    </div>

                    <h1
                        data-testid="hero-h1"
                        className="font-serif tracking-tight leading-[1.02] mt-6 text-[44px] sm:text-[56px] md:text-[68px] lg:text-[76px] text-brand-ink text-balance"
                    >
                        Open your fridge.
                        <br />
                        <span className="text-brand-terracotta italic" style={{ fontVariationSettings: "'opsz' 144" }}>
                            We&apos;ll plate dinner.
                        </span>
                    </h1>

                    <p
                        data-testid="hero-sub"
                        className="mt-7 text-lg md:text-xl text-brand-gray leading-relaxed max-w-xl"
                    >
                        Tell us what&apos;s in your kitchen — three dishes and a soup arrive in 30
                        seconds, with full recipes and a one-tap shopping list. Asian-Chinese
                        home-cooking, made effortless.
                    </p>

                    <div className="mt-9 flex flex-col sm:flex-row gap-3.5">
                        <a
                            data-testid="hero-primary-cta"
                            href={APP_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center justify-center gap-2 h-[58px] px-7 rounded-full bg-brand-terracotta text-white font-medium text-[15px] shadow-[0_10px_28px_rgba(224,122,95,0.35)] hover:-translate-y-0.5 hover:bg-brand-terracottaDark transition-all"
                        >
                            Generate tonight&apos;s menu
                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                        </a>
                        <a
                            data-testid="hero-secondary-cta"
                            href="#how-it-works"
                            className="inline-flex items-center justify-center gap-2 h-[58px] px-7 rounded-full bg-transparent border-2 border-brand-border text-brand-ink font-medium text-[15px] hover:border-brand-ink hover:-translate-y-0.5 transition-all"
                        >
                            <PlayCircle className="w-4 h-4" />
                            See it work (30s)
                        </a>
                    </div>

                    <p
                        data-testid="hero-trust-strip"
                        className="mt-9 text-[11px] uppercase tracking-[0.16em] text-brand-gray2 font-semibold flex flex-wrap items-center gap-x-3 gap-y-1.5"
                    >
                        <span>Powered by Claude Sonnet 4.5</span>
                        <span className="text-brand-border">•</span>
                        <span>Gemini Nano Banana</span>
                        <span className="text-brand-border">•</span>
                        <span>100% Asian-Chinese recipes</span>
                    </p>
                </motion.div>

                {/* Right visual column */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-6 relative"
                >
                    <div className="relative aspect-[4/5] lg:aspect-square w-full rounded-[28px] lg:rounded-[36px] overflow-hidden shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)]">
                        <img
                            data-testid="hero-image"
                            src={HERO_IMAGE}
                            alt="Top-down spread of Asian home-cooked dinner dishes"
                            fetchPriority="high"
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                        {/* Sticker badge */}
                        <div className="absolute top-5 right-5 bg-brand-cream/95 backdrop-blur rounded-full px-3.5 py-2 flex items-center gap-2 shadow-md">
                            <span className="w-2 h-2 rounded-full bg-brand-sage animate-pulse" />
                            <span className="text-[11px] font-semibold tracking-wide text-brand-ink">
                                Tonight&apos;s spread • 4 dishes
                            </span>
                        </div>
                        {/* Bottom caption card */}
                        <div className="absolute left-5 bottom-5 bg-white/95 backdrop-blur rounded-2xl px-4 py-3 max-w-[260px] shadow-lg">
                            <p className="text-[10px] uppercase tracking-wider text-brand-gray font-semibold">
                                Plated in
                            </p>
                            <p className="font-serif text-2xl text-brand-ink leading-none mt-0.5">
                                ~30s
                            </p>
                        </div>
                    </div>

                    {/* Floating phone mockup */}
                    <div
                        data-testid="hero-phone-mockup"
                        className="hidden md:block absolute -bottom-8 -left-6 lg:-left-16 z-20 animate-float-slow"
                    >
                        <div className="origin-bottom-right scale-[0.78] lg:scale-[0.86]">
                            <PhoneMockup variant="home" />
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
