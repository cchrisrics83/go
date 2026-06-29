import { Instagram, Twitter, Mail } from "lucide-react";

export default function Footer() {
    return (
        <footer
            data-testid="footer-section"
            className="bg-brand-ink text-brand-gray2 py-14"
        >
            <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6 items-start">
                <div>
                    <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full bg-brand-terracotta" />
                        <span className="font-serif font-bold text-xl text-white tracking-tight">
                            AI Meals Planner
                        </span>
                    </div>
                    <p className="text-sm text-brand-gray2 mt-3 max-w-xs leading-relaxed">
                        AI sous-chef for Asian kitchens. Three dishes and a soup, decided in 30
                        seconds.
                    </p>
                </div>

                <div className="flex flex-wrap gap-x-7 gap-y-2 md:justify-center">
                    {["About", "Privacy", "Contact", "Press kit"].map((l) => (
                        <a
                            key={l}
                            href="#"
                            data-testid={`footer-link-${l.toLowerCase().replace(/\s+/g, "-")}`}
                            className="text-sm text-brand-gray2 hover:text-white transition-colors"
                        >
                            {l}
                        </a>
                    ))}
                </div>

                <div className="flex items-center gap-3 md:justify-end">
                    <a
                        href="#"
                        aria-label="Instagram"
                        data-testid="footer-instagram"
                        className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center hover:border-brand-terracotta hover:text-white transition-colors"
                    >
                        <Instagram className="w-4 h-4" />
                    </a>
                    <a
                        href="#"
                        aria-label="Twitter"
                        data-testid="footer-twitter"
                        className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center hover:border-brand-terracotta hover:text-white transition-colors"
                    >
                        <Twitter className="w-4 h-4" />
                    </a>
                    <a
                        href="mailto:hello@aimealsplanner.app"
                        aria-label="Email"
                        data-testid="footer-email"
                        className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center hover:border-brand-terracotta hover:text-white transition-colors"
                    >
                        <Mail className="w-4 h-4" />
                    </a>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 md:px-10 mt-12 pt-6 border-t border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-brand-gray2">
                <p>© 2026 AI Meals Planner. All recipes belong to the kitchens that perfected them.</p>
                <p className="uppercase tracking-[0.16em]">Made for SEA home cooks</p>
            </div>
        </footer>
    );
}
