import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { ArrowRight, ChefHat, Loader2, Trash2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import { deleteMenu, listMenus } from "@/lib/api";
import { getSessionId } from "@/lib/session";

export default function History() {
    const [menus, setMenus] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const data = await listMenus(getSessionId());
                setMenus(data);
            } catch (e) {
                toast.error("Failed to load history");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const onDelete = async (id) => {
        if (!window.confirm("Delete this menu from history?")) return;
        try {
            await deleteMenu(id, getSessionId());
            setMenus((m) => m.filter((x) => x.id !== id));
            toast.success("Removed from history.");
        } catch {
            toast.error("Delete failed.");
        }
    };

    return (
        <AppShell>
            <div className="pt-10 md:pt-14">
                <p className="text-[11px] uppercase tracking-[0.22em] text-brand-terracotta font-semibold">
                    History
                </p>
                <h1 className="font-serif text-4xl md:text-5xl leading-[1.05] tracking-tight text-brand-ink mt-3">
                    Every dinner you&apos;ve planned.
                </h1>
                <p className="text-brand-gray mt-3 max-w-xl">
                    Stored anonymously on this device — clear your browser data to wipe.
                </p>
            </div>

            {loading ? (
                <div className="py-24 flex justify-center">
                    <Loader2 className="w-6 h-6 text-brand-terracotta animate-spin" />
                </div>
            ) : menus.length === 0 ? (
                <div className="mt-12 bg-white rounded-3xl border border-brand-border p-10 text-center">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-tint flex items-center justify-center">
                        <ChefHat className="w-6 h-6 text-brand-terracotta" />
                    </div>
                    <h2 className="font-serif text-2xl text-brand-ink mt-5">No menus yet</h2>
                    <p className="text-brand-gray mt-2 max-w-sm mx-auto">
                        Head back to the planner and generate your first spread.
                    </p>
                    <Link
                        to="/"
                        data-testid="history-empty-cta"
                        className="mt-6 inline-flex items-center gap-2 h-12 px-6 rounded-full bg-brand-terracotta text-white text-sm font-medium hover:bg-brand-terracottaDark transition-colors"
                    >
                        Start planning <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            ) : (
                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {menus.map((m, i) => (
                        <motion.div
                            key={m.id}
                            data-testid={`history-item-${m.id}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04 }}
                            className="bg-white rounded-3xl border border-brand-border p-6 hover:shadow-[0_12px_28px_rgba(0,0,0,0.06)] transition-shadow flex flex-col"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-[10px] uppercase tracking-widest text-brand-gray2 font-semibold">
                                        {new Date(m.created_at).toLocaleString()}
                                    </p>
                                    <h3 className="font-serif text-xl text-brand-ink mt-1">
                                        {m.days} day{m.days > 1 ? "s" : ""} ·{" "}
                                        {(m.plan?.length || 0) * 4} dishes
                                    </h3>
                                    {m.status && m.status !== "ready" && (
                                        <span
                                            className={`mt-2 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full ${
                                                m.status === "pending"
                                                    ? "bg-brand-mustard/20 text-brand-mustard"
                                                    : "bg-brand-terracotta/15 text-brand-terracotta"
                                            }`}
                                        >
                                            {m.status === "pending" ? (
                                                <Loader2 className="w-3 h-3 animate-spin" />
                                            ) : null}
                                            {m.status}
                                        </span>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onDelete(m.id)}
                                    aria-label="Delete menu"
                                    data-testid={`history-delete-${m.id}`}
                                    className="w-9 h-9 rounded-full border border-brand-border text-brand-gray hover:text-brand-terracotta hover:border-brand-terracotta flex items-center justify-center transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {(m.diets || []).map((d) => (
                                    <span
                                        key={d}
                                        className="text-[10px] uppercase tracking-wider font-semibold text-brand-sage bg-brand-sage/10 px-2 py-0.5 rounded-full"
                                    >
                                        {d}
                                    </span>
                                ))}
                                {(m.cuisines || []).slice(0, 3).map((c) => (
                                    <span
                                        key={c}
                                        className="text-[10px] uppercase tracking-wider font-semibold text-brand-terracotta bg-brand-tint px-2 py-0.5 rounded-full"
                                    >
                                        {c}
                                    </span>
                                ))}
                            </div>

                            <ul className="mt-4 space-y-1.5 text-sm text-brand-gray">
                                {m.plan?.[0]?.dishes?.slice(0, 4).map((d, i2) => (
                                    <li key={i2} className="truncate">
                                        · {d.name}
                                    </li>
                                ))}
                                {(m.plan?.length || 0) > 1 && (
                                    <li className="text-xs text-brand-gray2">
                                        + {(m.plan.length - 1) * 4} more dishes
                                    </li>
                                )}
                            </ul>

                            <Link
                                to={`/menu/${m.id}`}
                                data-testid={`history-open-${m.id}`}
                                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:text-brand-terracotta"
                            >
                                Open menu <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </motion.div>
                    ))}
                </div>
            )}
        </AppShell>
    );
}
