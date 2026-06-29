import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { APP_URL } from "./constants";

const links = [
    { href: "#features", label: "Features" },
    { href: "#how-it-works", label: "How it works" },
    { href: "#asian-kitchens", label: "For Asian Kitchens" },
    { href: "#faq", label: "FAQ" },
];

export default function Nav() {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <nav
            data-testid="nav-container"
            className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
                scrolled
                    ? "bg-brand-cream/85 backdrop-blur-xl border-b border-brand-border"
                    : "bg-transparent"
            }`}
        >
            <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between">
                <a
                    href="#top"
                    data-testid="nav-logo"
                    className="flex items-center gap-2.5 group"
                >
                    <span className="w-3 h-3 rounded-full bg-brand-terracotta shadow-[0_0_0_4px_rgba(224,122,95,0.15)] transition-all group-hover:shadow-[0_0_0_6px_rgba(224,122,95,0.2)]" />
                    <span className="font-serif font-bold text-lg md:text-xl tracking-tight text-brand-ink">
                        AI Meals Planner
                    </span>
                </a>

                <div
                    data-testid="nav-links"
                    className="hidden lg:flex items-center gap-9"
                >
                    {links.map((l) => (
                        <a
                            key={l.href}
                            href={l.href}
                            data-testid={`nav-link-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
                            className="text-sm font-medium text-brand-gray hover:text-brand-ink transition-colors"
                        >
                            {l.label}
                        </a>
                    ))}
                </div>

                <div className="flex items-center gap-3">
                    <a
                        data-testid="nav-cta"
                        href={APP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden sm:inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-brand-ink text-white text-sm font-medium hover:bg-brand-terracotta transition-colors shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
                    >
                        Open the app
                        <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <button
                        type="button"
                        aria-label="Toggle menu"
                        data-testid="nav-mobile-toggle"
                        onClick={() => setOpen((v) => !v)}
                        className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-full border border-brand-border bg-white"
                    >
                        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {open && (
                <div
                    data-testid="nav-mobile-menu"
                    className="lg:hidden bg-brand-cream/95 backdrop-blur-xl border-t border-brand-border px-6 py-6 flex flex-col gap-5"
                >
                    {links.map((l) => (
                        <a
                            key={l.href}
                            href={l.href}
                            onClick={() => setOpen(false)}
                            className="text-base font-medium text-brand-ink"
                        >
                            {l.label}
                        </a>
                    ))}
                    <a
                        href={APP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 h-12 px-5 rounded-full bg-brand-terracotta text-white font-medium justify-center"
                    >
                        Open the app <ArrowRight className="w-4 h-4" />
                    </a>
                </div>
            )}
        </nav>
    );
}
