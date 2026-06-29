import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { APP_URL, SECONDARY_IMAGES, HERO_IMAGE, revealVariants } from "./constants";

const DAYS = [
    {
        day: "MON",
        time: "55 min",
        dishes: ["Garlic prawns claypot", "Stir-fried kai-lan", "Steamed egg, dried shrimp", "Lotus root pork soup"],
        img: HERO_IMAGE,
    },
    {
        day: "TUE",
        time: "42 min",
        dishes: ["Hainanese chicken thigh", "Cucumber sesame salad", "Garlic spinach", "ABC soup"],
        img: SECONDARY_IMAGES[0],
    },
    {
        day: "WED",
        time: "50 min",
        dishes: ["Mala minced pork tofu", "Stir-fried bean sprouts", "Sambal egg", "Watercress soup"],
        img: SECONDARY_IMAGES[1],
    },
    {
        day: "THU",
        time: "38 min",
        dishes: ["Teochew steamed fish", "Sichuan smacked cucumber", "Garlic kangkong", "Chicken corn soup"],
        img: SECONDARY_IMAGES[2],
    },
    {
        day: "FRI",
        time: "60 min",
        dishes: ["Nyonya chicken curry", "Stir-fried long beans", "Acar pickles", "Bak kut teh"],
        img: HERO_IMAGE,
    },
];

const SHOPPING = [
    { l: "Prawns, 400g", on: true },
    { l: "Shiitake mushrooms, 6 pcs", on: true },
    { l: "Firm tofu, 1 block", on: false },
    { l: "Lotus root, 1 piece", on: false },
    { l: "Pork ribs, 500g", on: true },
];

export default function WeekPlan() {
    return (
        <section
            id="week-plan"
            data-testid="week-plan-section"
            className="py-24 md:py-32 bg-white relative overflow-hidden"
        >
            <div className="max-w-7xl mx-auto px-6 md:px-10">
                <motion.div {...revealVariants} className="max-w-3xl mb-14 md:mb-20">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                        Week plan
                    </p>
                    <h2 className="font-serif text-4xl md:text-5xl lg:text-[56px] leading-[1.05] tracking-tight text-brand-ink mt-4 text-balance">
                        One week. Five different dinners.{" "}
                        <span className="italic text-brand-sage">One shopping run.</span>
                    </h2>
                </motion.div>

                <div className="relative">
                    <div className="flex gap-5 lg:gap-6 overflow-x-auto no-scrollbar -mx-6 md:-mx-10 px-6 md:px-10 pb-6">
                        {DAYS.map((d, i) => (
                            <motion.div
                                key={d.day}
                                data-testid={`day-card-${d.day.toLowerCase()}`}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-60px" }}
                                transition={{ duration: 0.5, delay: i * 0.06 }}
                                className="group flex-shrink-0 w-64 md:w-72 h-[420px] rounded-3xl overflow-hidden relative shadow-[0_12px_32px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-transform duration-500"
                            >
                                <img
                                    src={d.img}
                                    alt={`${d.day} dinner plan`}
                                    loading="lazy"
                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                                    <span className="bg-white/95 backdrop-blur text-brand-ink text-[11px] font-bold tracking-[0.18em] px-3 py-1.5 rounded-full">
                                        {d.day}
                                    </span>
                                    <span className="text-white/90 text-[11px] font-medium bg-black/30 backdrop-blur px-2.5 py-1 rounded-full">
                                        {d.time}
                                    </span>
                                </div>
                                <div className="absolute bottom-5 left-5 right-5">
                                    <ul className="space-y-1.5">
                                        {d.dishes.map((dish) => (
                                            <li key={dish} className="text-white text-[13px] font-medium leading-snug">
                                                · {dish}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="mt-10 md:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Shopping list card */}
                    <motion.div
                        {...revealVariants}
                        data-testid="shopping-list-widget"
                        className="lg:col-span-7 bg-brand-cream rounded-[28px] p-7 md:p-9 border border-brand-border shadow-[0_8px_28px_rgba(0,0,0,0.05)]"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-[11px] uppercase tracking-[0.2em] text-brand-terracotta font-semibold">
                                    Consolidated shopping list
                                </p>
                                <h3 className="font-serif text-2xl md:text-3xl text-brand-ink mt-2">
                                    Mon–Fri. Deduped. Done.
                                </h3>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] uppercase tracking-wider text-brand-gray2 font-semibold">
                                    Progress
                                </p>
                                <p className="font-serif text-2xl text-brand-sage leading-none mt-1">60%</p>
                            </div>
                        </div>

                        <div className="mt-5 h-2 rounded-full bg-white border border-brand-border overflow-hidden">
                            <div className="h-full bg-brand-sage" style={{ width: "60%" }} />
                        </div>

                        <ul className="mt-6 space-y-2.5">
                            {SHOPPING.map((it) => (
                                <li
                                    key={it.l}
                                    className="flex items-center gap-3 bg-white rounded-2xl border border-brand-border px-4 py-3"
                                >
                                    <span
                                        className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                                            it.on
                                                ? "bg-brand-sage border-brand-sage"
                                                : "bg-white border-brand-border"
                                        }`}
                                    >
                                        {it.on && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                                    </span>
                                    <span
                                        className={`text-sm flex-1 ${
                                            it.on ? "line-through text-brand-gray2" : "text-brand-ink font-medium"
                                        }`}
                                    >
                                        {it.l}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    <motion.div {...revealVariants} className="lg:col-span-5">
                        <p className="font-serif text-2xl md:text-3xl leading-snug text-brand-ink">
                            We compare your fridge with the week&apos;s recipes, dedupe overlapping
                            ingredients, and only list what you&apos;re actually missing.
                        </p>
                        <a
                            data-testid="week-plan-cta"
                            href={APP_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-7 inline-flex items-center gap-2 h-[58px] px-7 rounded-full bg-brand-sage text-white font-medium text-[15px] hover:-translate-y-0.5 hover:bg-brand-ink transition-all shadow-[0_10px_28px_rgba(42,77,62,0.3)]"
                        >
                            Plan my week
                            <ArrowRight className="w-4 h-4" />
                        </a>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
