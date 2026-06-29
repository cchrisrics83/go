import { Clock, ChevronRight, Soup, ShoppingBag } from "lucide-react";

/**
 * A pure-HTML/CSS phone frame that previews the mobile app's home screen.
 * Variants: 'home' | 'diet' | 'results' | 'shopping'
 */
export default function PhoneMockup({ variant = "home", className = "" }) {
    return (
        <div
            data-testid={`phone-mockup-${variant}`}
            className={`relative w-[260px] h-[540px] md:w-[280px] md:h-[580px] bg-white rounded-[44px] border-[10px] border-brand-ink shadow-[0_30px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden ring-1 ring-black/5 ${className}`}
        >
            {/* Notch */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-5 bg-brand-ink rounded-full z-20" />
            {/* Status bar */}
            <div className="absolute top-0 inset-x-0 h-8 flex items-center justify-between px-6 text-[10px] font-semibold text-brand-ink z-10">
                <span>9:41</span>
                <span className="opacity-60">●●●●</span>
            </div>

            {variant === "home" && <HomeUI />}
            {variant === "diet" && <DietUI />}
            {variant === "results" && <ResultsUI />}
            {variant === "shopping" && <ShoppingUI />}
        </div>
    );
}

function HomeUI() {
    const tiles = [
        { e: "🧄", l: "Garlic" },
        { e: "🧅", l: "Onion" },
        { e: "🍗", l: "Chicken" },
        { e: "🥬", l: "Bok Choy" },
        { e: "🦐", l: "Prawn" },
        { e: "🍄", l: "Shiitake" },
        { e: "🌶️", l: "Chili" },
        { e: "🥚", l: "Egg" },
        { e: "🥕", l: "Carrot" },
    ];
    return (
        <div className="pt-10 px-5 h-full bg-brand-cream flex flex-col">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-brand-terracotta font-semibold">
                        Tonight&apos;s table
                    </p>
                    <h3 className="font-serif text-[18px] leading-tight text-brand-ink mt-0.5">
                        What&apos;s in your kitchen?
                    </h3>
                </div>
                <div className="w-8 h-8 rounded-full bg-white border border-brand-border flex items-center justify-center">
                    <Clock className="w-4 h-4 text-brand-ink" />
                </div>
            </div>

            <p className="text-[10px] uppercase tracking-wider text-brand-gray mt-4 mb-2 font-semibold">
                Vegetables
            </p>
            <div className="grid grid-cols-3 gap-2">
                {tiles.map((t, i) => (
                    <div
                        key={i}
                        className={`aspect-square rounded-2xl border flex flex-col items-center justify-center text-center transition ${
                            i === 0 || i === 4
                                ? "bg-brand-tint border-brand-terracotta"
                                : "bg-white border-brand-border"
                        }`}
                    >
                        <span className="text-xl leading-none">{t.e}</span>
                        <span className="text-[9px] mt-1 text-brand-ink font-medium">{t.l}</span>
                    </div>
                ))}
            </div>

            <div className="mt-auto pb-3">
                <div className="bg-brand-terracotta rounded-full h-11 flex items-center justify-center gap-1.5 shadow-[0_8px_18px_rgba(224,122,95,0.4)]">
                    <span className="text-white text-[12px] font-semibold">Generate tonight&apos;s menu</span>
                    <ChevronRight className="w-3.5 h-3.5 text-white" />
                </div>
            </div>
        </div>
    );
}

function DietUI() {
    const chips = [
        { l: "Halal", on: true },
        { l: "Vegetarian", on: false },
        { l: "No carb", on: false },
        { l: "Gluten-free", on: false },
        { l: "No pork", on: true },
        { l: "Dairy-free", on: false },
    ];
    return (
        <div className="pt-10 px-5 h-full bg-brand-cream flex flex-col">
            <p className="text-[10px] uppercase tracking-[0.18em] text-brand-terracotta font-semibold mt-2">
                Step 2 of 3
            </p>
            <h3 className="font-serif text-[20px] leading-tight text-brand-ink mt-1">
                Any restrictions tonight?
            </h3>
            <p className="text-[11px] text-brand-gray mt-1.5">Pick zero or many — we&apos;ll respect them.</p>

            <div className="flex flex-wrap gap-2 mt-5">
                {chips.map((c, i) => (
                    <div
                        key={i}
                        className={`px-3.5 py-2 rounded-full text-[11px] font-medium border ${
                            c.on
                                ? "bg-brand-sage text-white border-brand-sage"
                                : "bg-white text-brand-ink border-brand-border"
                        }`}
                    >
                        {c.on ? "✓ " : ""}
                        {c.l}
                    </div>
                ))}
            </div>

            <div className="mt-6 bg-white rounded-2xl border border-brand-border p-3.5">
                <p className="text-[10px] uppercase tracking-wider text-brand-gray font-semibold">
                    Active filters
                </p>
                <p className="text-[12px] text-brand-ink mt-1.5 font-medium">
                    Halal · No pork · No shaoxing wine
                </p>
            </div>

            <div className="mt-auto pb-3">
                <div className="bg-brand-ink rounded-full h-11 flex items-center justify-center gap-1.5">
                    <span className="text-white text-[12px] font-semibold">Continue</span>
                    <ChevronRight className="w-3.5 h-3.5 text-white" />
                </div>
            </div>
        </div>
    );
}

function ResultsUI() {
    const dishes = [
        { name: "Garlic prawns, claypot style", time: "22 min", tag: "Main" },
        { name: "Stir-fried bok choy, fermented bean", time: "9 min", tag: "Main" },
        { name: "Steamed egg, dried shrimp", time: "14 min", tag: "Main" },
        { name: "Lotus root & pork rib soup", time: "55 min", tag: "Soup" },
    ];
    return (
        <div className="pt-10 px-4 h-full bg-brand-cream overflow-hidden">
            <p className="text-[10px] uppercase tracking-[0.18em] text-brand-terracotta font-semibold mt-2">
                Tonight&apos;s spread
            </p>
            <h3 className="font-serif text-[17px] leading-tight text-brand-ink mt-1">
                3 mains + a soup, ready.
            </h3>

            <div className="mt-4 space-y-2.5">
                {dishes.map((d, i) => (
                    <div
                        key={i}
                        className="bg-white rounded-2xl border border-brand-border p-2.5 flex gap-2.5 items-center"
                    >
                        <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                                d.tag === "Soup" ? "bg-brand-sage/10" : "bg-brand-tint"
                            }`}
                        >
                            {d.tag === "Soup" ? "🍲" : ["🦐", "🥬", "🥚"][i]}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-semibold text-brand-ink leading-tight truncate">
                                {d.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                                <span
                                    className={`text-[8px] uppercase tracking-wide font-bold px-1.5 py-0.5 rounded ${
                                        d.tag === "Soup"
                                            ? "bg-brand-sage text-white"
                                            : "bg-brand-terracotta text-white"
                                    }`}
                                >
                                    {d.tag}
                                </span>
                                <span className="text-[10px] text-brand-gray">{d.time}</span>
                            </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-brand-gray2" />
                    </div>
                ))}
            </div>

            <div className="absolute bottom-3 inset-x-4">
                <div className="bg-brand-ink rounded-full h-10 flex items-center justify-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-white" />
                    <span className="text-white text-[11px] font-semibold">Build shopping list</span>
                </div>
            </div>
        </div>
    );
}

function ShoppingUI() {
    const items = [
        { l: "Prawns, 400g", on: true },
        { l: "Shiitake mushrooms, 6 pcs", on: true },
        { l: "Firm tofu, 1 block", on: false },
        { l: "Lotus root, 1 piece", on: false },
        { l: "Pork ribs, 500g", on: true },
        { l: "Goji berries, small bunch", on: false },
    ];
    return (
        <div className="pt-10 px-5 h-full bg-brand-cream flex flex-col">
            <p className="text-[10px] uppercase tracking-[0.18em] text-brand-terracotta font-semibold mt-2">
                Shopping list
            </p>
            <h3 className="font-serif text-[18px] leading-tight text-brand-ink mt-1">
                Only what you&apos;re missing.
            </h3>

            <div className="mt-4">
                <div className="flex items-center justify-between text-[10px] text-brand-gray mb-1">
                    <span>3 of 6 ticked</span>
                    <span>50%</span>
                </div>
                <div className="h-1.5 rounded-full bg-brand-border overflow-hidden">
                    <div className="h-full bg-brand-sage w-1/2" />
                </div>
            </div>

            <div className="mt-4 space-y-2">
                {items.map((it, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-3 bg-white rounded-xl border border-brand-border p-2.5"
                    >
                        <div
                            className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                                it.on
                                    ? "bg-brand-sage border-brand-sage"
                                    : "bg-white border-brand-border"
                            }`}
                        >
                            {it.on && <span className="text-white text-[9px]">✓</span>}
                        </div>
                        <span
                            className={`text-[11px] flex-1 ${
                                it.on ? "line-through text-brand-gray2" : "text-brand-ink font-medium"
                            }`}
                        >
                            {it.l}
                        </span>
                    </div>
                ))}
            </div>

            <div className="mt-auto pb-3">
                <div className="bg-brand-terracotta rounded-full h-11 flex items-center justify-center gap-1.5">
                    <Soup className="w-3.5 h-3.5 text-white" />
                    <span className="text-white text-[12px] font-semibold">Share to family chat</span>
                </div>
            </div>
        </div>
    );
}
