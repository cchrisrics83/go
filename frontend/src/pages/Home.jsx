import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Loader2, Plus, Shuffle, X, Sparkles } from "lucide-react";
import AppShell from "@/components/AppShell";
import {
    CATEGORIES,
    CUISINES,
    DAY_OPTIONS,
    DIETS,
    PANTRY_DEFAULTS,
    pickRandom,
} from "@/lib/data";
import { generateMenu } from "@/lib/api";
import { getSessionId } from "@/lib/session";

const PRESELECT_PER_CATEGORY = 6;

function initialSelection() {
    const set = new Set();
    CATEGORIES.forEach((c) => {
        pickRandom(c.items, PRESELECT_PER_CATEGORY).forEach((it) => set.add(it.name));
    });
    return set;
}

export default function Home() {
    const navigate = useNavigate();
    const [selected, setSelected] = useState(() => initialSelection());
    const [custom, setCustom] = useState([]);
    const [customInput, setCustomInput] = useState("");
    const [diets, setDiets] = useState(new Set());
    const [cuisines, setCuisines] = useState(new Set(["malaysian", "singaporean", "thai", "western"]));
    const [days, setDays] = useState(1);
    const [loading, setLoading] = useState(false);

    const totalSelected = selected.size + custom.length;

    const toggleIngredient = (name) => {
        setSelected((s) => {
            const next = new Set(s);
            if (next.has(name)) next.delete(name);
            else next.add(name);
            return next;
        });
    };

    const selectAll = (cat) => {
        setSelected((s) => {
            const next = new Set(s);
            const isAllSelected = cat.items.every((it) => next.has(it.name));
            if (isAllSelected) {
                cat.items.forEach((it) => next.delete(it.name));
            } else {
                cat.items.forEach((it) => next.add(it.name));
            }
            return next;
        });
    };

    const reshuffle = () => {
        setSelected(initialSelection());
        toast.success("Reshuffled — 6 random ingredients per category.");
    };

    const addCustom = () => {
        const value = customInput.trim().toLowerCase();
        if (!value) return;
        if (custom.includes(value) || selected.has(value)) {
            toast.info("Already added.");
            setCustomInput("");
            return;
        }
        setCustom((c) => [...c, value]);
        setCustomInput("");
    };

    const removeCustom = (name) => setCustom((c) => c.filter((v) => v !== name));

    const toggleDiet = (id) =>
        setDiets((s) => {
            const next = new Set(s);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });

    const toggleCuisine = (id) =>
        setCuisines((s) => {
            const next = new Set(s);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            if (next.size === 0) return s; // must keep at least one
            return next;
        });

    const onGenerate = async () => {
        if (totalSelected === 0) {
            toast.error("Pick at least one ingredient first.");
            return;
        }
        if (cuisines.size === 0) {
            toast.error("Pick at least one cuisine.");
            return;
        }
        setLoading(true);
        try {
            const payload = {
                session_id: getSessionId(),
                diets: Array.from(diets),
                ingredients: [...Array.from(selected), ...custom],
                cuisines: Array.from(cuisines),
                days,
            };
            const menu = await generateMenu(payload);
            toast.success("Chef is plating — hang tight!");
            navigate(`/menu/${menu.id || menu.menu_id}`);
        } catch (err) {
            const detail = err?.response?.data?.detail || err.message || "Failed to generate menu";
            toast.error(detail);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AppShell>
            <section className="pt-10 md:pt-14 pb-8 md:pb-10">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-tint/70 border border-brand-terracotta/25">
                    <Sparkles className="w-3.5 h-3.5 text-brand-terracotta" />
                    <span className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                        Tonight&apos;s spread
                    </span>
                </div>
                <h1 className="font-serif tracking-tight leading-[1.02] mt-5 text-[38px] sm:text-5xl md:text-[62px] text-brand-ink text-balance">
                    What&apos;s in your kitchen?{" "}
                    <span className="italic text-brand-terracotta">Let&apos;s plate dinner.</span>
                </h1>
                <p className="mt-5 text-base md:text-lg text-brand-gray leading-relaxed max-w-2xl">
                    Pick your ingredients, tell us about any diets, and we&apos;ll design a full menu
                    (3 mains + 1 soup per day) with recipes, portions, difficulty, and a shopping list.
                </p>
            </section>

            {/* Diets */}
            <section data-testid="diet-section" className="mt-4">
                <SectionHeading step="01" title="Any dietary restrictions?" hint="Pick zero or many." />
                <div className="mt-5 flex flex-wrap gap-2.5">
                    {DIETS.map((d) => {
                        const on = diets.has(d.id);
                        return (
                            <button
                                key={d.id}
                                type="button"
                                onClick={() => toggleDiet(d.id)}
                                data-testid={`diet-${d.id}`}
                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium transition-all ${
                                    on
                                        ? "bg-brand-sage border-brand-sage text-white shadow-[0_6px_18px_rgba(42,77,62,0.25)]"
                                        : "bg-white border-brand-border text-brand-ink hover:border-brand-ink"
                                }`}
                            >
                                <span>{d.emoji}</span>
                                {on ? "✓ " : ""}
                                {d.label}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Cuisines */}
            <section data-testid="cuisine-section" className="mt-12">
                <SectionHeading
                    step="02"
                    title="Cuisines to rotate"
                    hint="At least one — we mix them across the week."
                />
                <div className="mt-5 flex flex-wrap gap-2.5">
                    {CUISINES.map((c) => {
                        const on = cuisines.has(c.id);
                        return (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => toggleCuisine(c.id)}
                                data-testid={`cuisine-${c.id}`}
                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium transition-all ${
                                    on
                                        ? "bg-brand-terracotta border-brand-terracotta text-white shadow-[0_6px_18px_rgba(224,122,95,0.28)]"
                                        : "bg-white border-brand-border text-brand-ink hover:border-brand-ink"
                                }`}
                            >
                                <span>{c.emoji}</span>
                                {c.label}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Ingredients */}
            <section data-testid="ingredients-section" className="mt-12">
                <div className="flex items-end justify-between gap-4 flex-wrap">
                    <SectionHeading
                        step="03"
                        title="What ingredients do you have?"
                        hint={`${totalSelected} selected · we picked 6 random per category to start`}
                    />
                    <button
                        type="button"
                        onClick={reshuffle}
                        data-testid="reshuffle-btn"
                        className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-brand-border bg-white text-sm font-medium text-brand-ink hover:border-brand-ink transition-colors"
                    >
                        <Shuffle className="w-3.5 h-3.5" />
                        Reshuffle random 6
                    </button>
                </div>

                <div className="mt-6 space-y-8">
                    {CATEGORIES.map((cat) => {
                        const isAllSelected = cat.items.every((it) => selected.has(it.name));
                        return (
                            <div key={cat.id} data-testid={`category-${cat.id}`}>
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-xl">{cat.emoji}</span>
                                        <h3 className="font-serif text-xl md:text-2xl text-brand-ink">
                                            {cat.label}
                                        </h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => selectAll(cat)}
                                        data-testid={`select-all-${cat.id}`}
                                        className="text-xs uppercase tracking-wider font-semibold text-brand-terracotta hover:underline"
                                    >
                                        {isAllSelected ? "Clear all" : "Select all"}
                                    </button>
                                </div>

                                <div className="mt-3 flex flex-wrap gap-2">
                                    {cat.items.map((it) => {
                                        const on = selected.has(it.name);
                                        return (
                                            <button
                                                type="button"
                                                key={it.name}
                                                onClick={() => toggleIngredient(it.name)}
                                                data-testid={`ingredient-${it.name.replace(/\s+/g, "-").replace(/[()]/g, "")}`}
                                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-sm transition-all ${
                                                    on
                                                        ? "bg-brand-tint border-brand-terracotta text-brand-ink shadow-sm"
                                                        : "bg-white border-brand-border text-brand-gray hover:border-brand-ink hover:text-brand-ink"
                                                }`}
                                            >
                                                <span className="text-base leading-none">{it.emoji}</span>
                                                <span className="capitalize">{it.name}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Custom add */}
                <div data-testid="custom-ingredient-section" className="mt-8 bg-white rounded-2xl border border-brand-border p-5">
                    <h4 className="font-serif text-lg text-brand-ink">Add your own</h4>
                    <p className="text-sm text-brand-gray mt-1">
                        Got something not on the list? Type it in — chinese celery, salted egg, laksa leaves…
                    </p>
                    <div className="mt-4 flex gap-2">
                        <input
                            data-testid="custom-input"
                            value={customInput}
                            onChange={(e) => setCustomInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    addCustom();
                                }
                            }}
                            placeholder="e.g. salted egg"
                            className="flex-1 h-11 px-4 rounded-full border border-brand-border bg-brand-cream text-sm outline-none focus:border-brand-terracotta transition-colors"
                        />
                        <button
                            type="button"
                            onClick={addCustom}
                            data-testid="custom-add-btn"
                            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-brand-ink text-white text-sm font-medium hover:bg-brand-terracotta transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add
                        </button>
                    </div>
                    {custom.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {custom.map((c) => (
                                <span
                                    key={c}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-tint text-brand-ink text-sm font-medium"
                                >
                                    {c}
                                    <button
                                        type="button"
                                        onClick={() => removeCustom(c)}
                                        aria-label={`Remove ${c}`}
                                        className="hover:text-brand-terracotta"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Pantry defaults notice */}
                <div className="mt-5 flex items-start gap-2.5 text-sm text-brand-gray">
                    <span className="text-lg leading-none">🧴</span>
                    <p>
                        We assume you already have:{" "}
                        <span className="text-brand-ink font-medium">
                            {PANTRY_DEFAULTS.join(", ")}
                        </span>
                        .
                    </p>
                </div>
            </section>

            {/* Plan length */}
            <section data-testid="days-section" className="mt-14">
                <SectionHeading step="04" title="How far ahead?" hint="Each day = 3 mains + 1 soup." />
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {DAY_OPTIONS.map((opt) => {
                        const on = days === opt.value;
                        return (
                            <button
                                type="button"
                                key={opt.value}
                                onClick={() => setDays(opt.value)}
                                data-testid={`days-${opt.value}`}
                                className={`text-left rounded-2xl border p-5 transition-all ${
                                    on
                                        ? "bg-brand-ink border-brand-ink text-white shadow-[0_10px_28px_rgba(0,0,0,0.15)]"
                                        : "bg-white border-brand-border hover:border-brand-ink"
                                }`}
                            >
                                <div className="font-serif text-2xl">{opt.label}</div>
                                <div
                                    className={`text-xs mt-1 ${
                                        on ? "text-white/75" : "text-brand-gray"
                                    }`}
                                >
                                    {opt.sub}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Generate CTA */}
            <div className="mt-12 sticky bottom-4 z-30">
                <div className="bg-brand-ink rounded-full p-1.5 shadow-[0_18px_44px_rgba(0,0,0,0.25)] flex items-center justify-between gap-3">
                    <div className="pl-4 text-white text-xs md:text-sm">
                        <span className="font-semibold">{totalSelected}</span> ingredients ·{" "}
                        <span className="font-semibold">
                            {days} day{days > 1 ? "s" : ""}
                        </span>{" "}
                        · {cuisines.size} cuisine{cuisines.size > 1 ? "s" : ""}
                    </div>
                    <button
                        type="button"
                        onClick={onGenerate}
                        disabled={loading}
                        data-testid="generate-btn"
                        className="inline-flex items-center justify-center gap-2 h-12 md:h-14 px-6 md:px-8 rounded-full bg-brand-terracotta text-white text-sm md:text-[15px] font-semibold hover:bg-brand-terracottaDark transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" /> Chef is plating…
                            </>
                        ) : (
                            <>
                                Generate menu
                                <ArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {loading && (
                    <motion.div
                        key="loader"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40 bg-brand-cream/70 backdrop-blur-sm flex items-center justify-center pointer-events-none"
                    >
                        <div className="bg-white rounded-3xl border border-brand-border p-8 shadow-[0_24px_60px_rgba(0,0,0,0.15)] max-w-sm text-center">
                            <div className="w-14 h-14 mx-auto rounded-full bg-brand-tint flex items-center justify-center">
                                <Loader2 className="w-6 h-6 text-brand-terracotta animate-spin" />
                            </div>
                            <h3 className="font-serif text-2xl text-brand-ink mt-5">
                                Chef is plating your menu…
                            </h3>
                            <p className="text-sm text-brand-gray mt-2">
                                Balancing {days === 1 ? "tonight&apos;s" : `${days} days of`} flavours,
                                textures & cuisines. This takes 20–40 seconds.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </AppShell>
    );
}

function SectionHeading({ step, title, hint }) {
    return (
        <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                Step {step}
            </p>
            <h2 className="font-serif text-2xl md:text-3xl text-brand-ink mt-2 tracking-tight">
                {title}
            </h2>
            {hint && <p className="text-sm text-brand-gray mt-1">{hint}</p>}
        </div>
    );
}
