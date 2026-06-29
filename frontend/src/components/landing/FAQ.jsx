import { motion } from "framer-motion";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { revealVariants } from "./constants";

const FAQS = [
    {
        q: "Do I have to type every ingredient?",
        a: "No. We start with the most common Singapore/SEA pantry staples as a bento grid — tap to add. You only type when you've got something unusual, like fresh laksa leaves or homemade chili oil.",
    },
    {
        q: "Does it actually respect halal / vegetarian / no-carb?",
        a: "Yes — the dietary filters are passed into the recipe generation, not bolted on after. Halal kitchens won't see pork, lard, or shaoxing wine. Vegetarian won't see fish sauce, chicken stock, or oyster sauce. We've tested this hard.",
    },
    {
        q: "Are the photos real food?",
        a: "They're AI-generated previews (via Gemini Nano Banana) so every dish has visual identity even when it's a one-off variation. When image generation is paused or unavailable, we fall back to curated stock photography that matches the dish.",
    },
    {
        q: "Is it free?",
        a: "Yes, completely free during beta. We may introduce a pro tier later for unlimited week plans, multi-household plans, and grocery integrations — but the core 'what should I cook tonight?' flow will stay free.",
    },
    {
        q: "Why Asian-Chinese recipes specifically?",
        a: "Because every other recipe app already does pasta and tacos. We focus on Cantonese, Sichuan, Teochew, Hainanese, and Nyonya home-cooking — the food we actually eat in Singapore, Malaysia, and across SEA.",
    },
    {
        q: "Can I save my favourite dishes?",
        a: "Yes. Tap the heart on any recipe and it goes into your cookbook. You can also see a history of every dinner you've generated, so you can spot the ones your kids actually finished.",
    },
    {
        q: "Does it work offline?",
        a: "The recipe and shopping list screens cache for offline use once you've generated them. The initial menu generation requires a connection because that's when the AI is doing its work.",
    },
    {
        q: "Where's the iOS / Android app?",
        a: "The app currently runs in Expo Go and as a mobile web app — both link out from this page. Native TestFlight and Play Store builds are coming once we exit beta.",
    },
];

export default function FAQ() {
    return (
        <section id="faq" data-testid="faq-section" className="py-24 md:py-32 bg-white">
            <div className="max-w-3xl mx-auto px-6 md:px-10">
                <motion.div {...revealVariants} className="mb-12 md:mb-16">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                        Questions
                    </p>
                    <h2 className="font-serif text-4xl md:text-5xl lg:text-[52px] leading-[1.05] tracking-tight text-brand-ink mt-4">
                        Common questions.
                    </h2>
                </motion.div>

                <motion.div {...revealVariants}>
                    <Accordion type="single" collapsible className="w-full">
                        {FAQS.map((f, i) => (
                            <AccordionItem
                                key={i}
                                value={`item-${i}`}
                                data-testid={`faq-item-${i + 1}`}
                                className="border-b border-brand-border"
                            >
                                <AccordionTrigger
                                    className="text-left font-serif text-lg md:text-xl text-brand-ink hover:no-underline py-6 [&[data-state=open]]:text-brand-terracotta"
                                >
                                    {f.q}
                                </AccordionTrigger>
                                <AccordionContent className="text-base text-brand-gray leading-relaxed pb-7 pr-6">
                                    {f.a}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </motion.div>
            </div>
        </section>
    );
}
