import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Check,
    ChefHat,
    Clock,
    Copy,
    ImageIcon,
    Loader2,
    ShoppingBasket,
    Soup,
    Utensils,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import DishCard from "@/components/DishCard";
import { getMenu, generateDishImage, pollMenu } from "@/lib/api";

const DIET_LABEL = {
    halal: "Halal",
    vegetarian: "Vegetarian",
    "no-carb": "No carb",
    "kids-friendly": "Kids-friendly",
    "meat-feast": "Meat feast",
};

export default function Results() {
    const { menuId } = useParams();
    const [menu, setMenu] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [imgLoading, setImgLoading] = useState({}); // dishId -> bool

    useEffect(() => {
        let alive = true;
        (async () => {
            setLoading(true);
            try {
                // First fetch
                let m = await getMenu(menuId);
                if (!alive) return;
                setMenu(m);
                // If still pending, poll until ready
                if (m.status !== "ready") {
                    setLoading(true);
                    m = await pollMenu(menuId, { intervalMs: 3000, timeoutMs: 240_000 });
                    if (!alive) return;
                    setMenu(m);
                }
                setLoading(false);
                // Then kick off images in parallel with concurrency 2
                await triggerImages(m, () => alive, (updater) => {
                    if (alive) setMenu(updater);
                }, setImgLoading);
            } catch (e) {
                if (alive) setError(e?.response?.data?.detail || e.message || "Failed to load menu");
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [menuId]);

    const copyMenu = async () => {
        if (!menu) return;
        const text = buildShareableText(menu);
        try {
            await navigator.clipboard.writeText(text);
            toast.success("Menu copied to clipboard — paste it anywhere.");
        } catch {
            toast.error("Clipboard blocked. Long-press and copy manually.");
        }
    };

    const copyShopping = async () => {
        if (!menu?.shopping_list?.length) return;
        const text = buildShoppingText(menu);
        try {
            await navigator.clipboard.writeText(text);
            toast.success("Shopping list copied.");
        } catch {
            toast.error("Clipboard blocked.");
        }
    };

    if (loading && (!menu || menu.status !== "ready")) {
        return (
            <AppShell>
                <div className="py-32 flex flex-col items-center justify-center text-center">
                    <div className="w-14 h-14 rounded-full bg-brand-tint flex items-center justify-center">
                        <Loader2 className="w-6 h-6 text-brand-terracotta animate-spin" />
                    </div>
                    <h2 className="font-serif text-2xl md:text-3xl text-brand-ink mt-6 max-w-md">
                        Chef is plating your menu…
                    </h2>
                    <p className="mt-2 text-sm text-brand-gray max-w-sm">
                        Designing dishes, balancing flavours and building the shopping list. This takes
                        20–90 seconds depending on the plan length.
                    </p>
                </div>
            </AppShell>
        );
    }

    if (error || !menu || menu.status === "failed") {
        return (
            <AppShell>
                <div className="py-32 text-center">
                    <p className="font-serif text-3xl text-brand-ink">
                        {menu?.status === "failed" ? "Menu generation failed" : "Menu not found"}
                    </p>
                    <p className="text-brand-gray mt-2">{error || menu?.error}</p>
                    <Link
                        to="/"
                        className="mt-6 inline-flex items-center gap-2 h-12 px-6 rounded-full bg-brand-terracotta text-white font-medium"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to planner
                    </Link>
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell>
            <div className="pt-8 md:pt-12">
                <Link
                    to="/"
                    data-testid="results-back"
                    className="inline-flex items-center gap-1.5 text-sm text-brand-gray hover:text-brand-ink transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" /> New menu
                </Link>

                <div className="mt-4 flex items-start justify-between gap-4 flex-wrap">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                            Your menu · {menu.days} day{menu.days > 1 ? "s" : ""}
                        </p>
                        <h1 className="font-serif text-4xl md:text-5xl leading-[1.05] tracking-tight text-brand-ink mt-2">
                            Tonight&apos;s spread,{" "}
                            <span className="italic text-brand-terracotta">plated.</span>
                        </h1>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {(menu.diets || []).map((d) => (
                                <span
                                    key={d}
                                    className="text-[11px] uppercase tracking-wider font-semibold text-brand-sage bg-brand-sage/10 px-2.5 py-1 rounded-full"
                                >
                                    {DIET_LABEL[d] || d}
                                </span>
                            ))}
                            {(menu.cuisines || []).map((c) => (
                                <span
                                    key={c}
                                    className="text-[11px] uppercase tracking-wider font-semibold text-brand-terracotta bg-brand-tint px-2.5 py-1 rounded-full"
                                >
                                    {c}
                                </span>
                            ))}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={copyMenu}
                        data-testid="share-menu-btn"
                        className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-brand-ink text-white text-sm font-medium hover:bg-brand-terracotta transition-colors"
                    >
                        <Copy className="w-3.5 h-3.5" /> Copy full menu
                    </button>
                </div>
            </div>

            {/* Days */}
            <div className="mt-10 md:mt-14 space-y-14 md:space-y-20">
                {menu.plan.map((day) => (
                    <DaySection
                        key={day.day}
                        day={day}
                        imgLoading={imgLoading}
                    />
                ))}
            </div>

            {/* Shopping list */}
            <ShoppingList menu={menu} onCopy={copyShopping} />
        </AppShell>
    );
}

function DaySection({ day, imgLoading }) {
    return (
        <motion.section
            data-testid={`day-section-${day.day}`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
        >
            <div className="flex items-center gap-4">
                <span className="font-serif text-5xl md:text-6xl text-brand-terracotta/25 leading-none">
                    {String(day.day).padStart(2, "0")}
                </span>
                <div>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                        {day.label}
                    </p>
                    <h2 className="font-serif text-2xl md:text-3xl text-brand-ink mt-1">
                        3 mains + 1 soup
                    </h2>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
                {day.dishes.map((dish) => (
                    <DishCard
                        key={dish.id}
                        dish={dish}
                        loadingImage={!!imgLoading[dish.id]}
                    />
                ))}
            </div>
        </motion.section>
    );
}

function ShoppingList({ menu, onCopy }) {
    const [checked, setChecked] = useState(() => new Set());
    const items = menu.shopping_list || [];

    const toggle = (idx) => {
        setChecked((s) => {
            const next = new Set(s);
            if (next.has(idx)) next.delete(idx);
            else next.add(idx);
            return next;
        });
    };

    const progress = items.length ? Math.round((checked.size / items.length) * 100) : 0;

    return (
        <section data-testid="shopping-list-section" className="mt-16 md:mt-24">
            <div className="bg-brand-ink rounded-[28px] p-7 md:p-10 text-white relative overflow-hidden">
                <div
                    aria-hidden
                    className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-brand-terracotta/40 blur-3xl"
                />
                <div className="relative flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                        <span className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center">
                            <ShoppingBasket className="w-5 h-5" />
                        </span>
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.24em] text-white/60 font-semibold">
                                Short-of list
                            </p>
                            <h2 className="font-serif text-2xl md:text-3xl text-white mt-0.5">
                                {items.length ? "What you need to buy" : "You have everything!"}
                            </h2>
                        </div>
                    </div>
                    {items.length > 0 && (
                        <button
                            type="button"
                            onClick={onCopy}
                            data-testid="copy-shopping-btn"
                            className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-white text-brand-ink text-sm font-medium hover:bg-brand-tint transition-colors"
                        >
                            <Copy className="w-3.5 h-3.5" /> Copy list
                        </button>
                    )}
                </div>

                {items.length > 0 && (
                    <>
                        <div className="relative mt-6">
                            <div className="flex items-center justify-between text-xs text-white/70 mb-2">
                                <span>
                                    {checked.size} of {items.length} ticked
                                </span>
                                <span>{progress}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                <div
                                    className="h-full bg-brand-terracotta transition-all"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>

                        <ul className="relative mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {items.map((it, idx) => {
                                const on = checked.has(idx);
                                return (
                                    <li
                                        key={`${it.name}-${idx}`}
                                        data-testid={`shopping-item-${idx}`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggle(idx)}
                                            className="w-full flex items-center gap-3 bg-white/[0.06] hover:bg-white/[0.1] rounded-2xl px-4 py-3 text-left transition-colors border border-white/5"
                                        >
                                            <span
                                                className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                                                    on
                                                        ? "bg-brand-terracotta border-brand-terracotta"
                                                        : "bg-transparent border-white/30"
                                                }`}
                                            >
                                                {on && (
                                                    <Check
                                                        className="w-3 h-3 text-white"
                                                        strokeWidth={3}
                                                    />
                                                )}
                                            </span>
                                            <span className="flex-1">
                                                <span
                                                    className={`text-sm font-medium ${
                                                        on ? "line-through text-white/50" : "text-white"
                                                    }`}
                                                >
                                                    {it.name}
                                                </span>
                                                {(it.quantity || it.unit) && (
                                                    <span
                                                        className={`ml-2 text-xs ${
                                                            on ? "text-white/40" : "text-white/60"
                                                        }`}
                                                    >
                                                        {it.quantity || ""} {it.unit || ""}
                                                    </span>
                                                )}
                                            </span>
                                            {it.category && (
                                                <span className="text-[10px] uppercase tracking-wider text-white/40">
                                                    {it.category}
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}
            </div>
        </section>
    );
}

async function triggerImages(menu, isAlive, setMenu, setImgLoading) {
    if (!menu?.plan) return;
    // Flatten all dishes into a queue
    const queue = [];
    for (const day of menu.plan) {
        for (const dish of day.dishes) {
            if (!dish.image) queue.push(dish);
        }
    }
    const CONCURRENCY = 2;
    let cursor = 0;

    const applyImage = (dishId, url) => {
        setMenu((prev) => {
            if (!prev) return prev;
            return {
                ...prev,
                plan: prev.plan.map((d) => ({
                    ...d,
                    dishes: d.dishes.map((x) =>
                        x.id === dishId ? { ...x, image: url } : x
                    ),
                })),
            };
        });
    };

    const worker = async () => {
        while (isAlive()) {
            const idx = cursor++;
            if (idx >= queue.length) break;
            const dish = queue[idx];
            setImgLoading((s) => ({ ...s, [dish.id]: true }));
            try {
                const url = await generateDishImage(menu.id, dish.id);
                if (url && isAlive()) applyImage(dish.id, url);
            } catch {
                // ignore individual failures
            } finally {
                setImgLoading((s) => {
                    const next = { ...s };
                    delete next[dish.id];
                    return next;
                });
            }
        }
    };

    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
}

function buildShareableText(menu) {
    const lines = [];
    lines.push(`🧑‍🍳 Smart AI Chef · ${menu.days}-day menu`);
    if (menu.diets?.length) lines.push(`Diet: ${menu.diets.join(", ")}`);
    if (menu.cuisines?.length) lines.push(`Cuisines: ${menu.cuisines.join(", ")}`);
    lines.push("");
    menu.plan.forEach((day) => {
        lines.push(`— ${day.label} —`);
        day.dishes.forEach((d) => {
            lines.push(
                `  • ${d.name} (${d.type === "soup" ? "soup" : "main"}, ${d.difficulty}, ${
                    (d.prep_minutes || 0) + (d.cook_minutes || 0)
                } min, ${d.cuisine})`
            );
            (d.ingredients || []).forEach((ing) => {
                lines.push(`     - ${ing.quantity ?? ""} ${ing.unit ?? ""} ${ing.name}`.trim());
            });
            (d.instructions || []).forEach((step, i) => {
                lines.push(`     ${i + 1}. ${step}`);
            });
            if (d.tips) lines.push(`     Tip: ${d.tips}`);
            lines.push("");
        });
    });
    if (menu.shopping_list?.length) {
        lines.push("🛒 Shopping list:");
        menu.shopping_list.forEach((it) => {
            lines.push(`  - ${it.name} ${it.quantity ?? ""} ${it.unit ?? ""}`.trim());
        });
    }
    return lines.join("\n");
}

function buildShoppingText(menu) {
    const lines = ["🛒 Smart AI Chef · Shopping list", ""];
    menu.shopping_list.forEach((it) => {
        lines.push(`- ${it.name} ${it.quantity ?? ""} ${it.unit ?? ""}`.trim());
    });
    return lines.join("\n");
}

// Unused imports guard to satisfy eslint if tree-shaken
void ChefHat;
void Utensils;
void Soup;
void Clock;
void ImageIcon;
