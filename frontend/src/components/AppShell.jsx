import { Link, useLocation } from "react-router-dom";
import { ChefHat, History as HistoryIcon, Home as HomeIcon } from "lucide-react";

export default function AppShell({ children }) {
    const { pathname } = useLocation();
    return (
        <div data-testid="app-shell" className="min-h-screen bg-brand-cream text-brand-ink font-sans">
            <header className="sticky top-0 z-40 bg-brand-cream/85 backdrop-blur-xl border-b border-brand-border">
                <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
                    <Link to="/" data-testid="nav-logo" className="flex items-center gap-2.5 group">
                        <span className="w-9 h-9 rounded-xl bg-brand-terracotta flex items-center justify-center shadow-[0_6px_18px_rgba(224,122,95,0.35)]">
                            <ChefHat className="w-5 h-5 text-white" strokeWidth={2.2} />
                        </span>
                        <div className="leading-tight">
                            <div className="font-serif font-bold text-lg tracking-tight text-brand-ink">
                                Smart AI Chef
                            </div>
                            <div className="text-[10px] uppercase tracking-[0.18em] text-brand-gray2 font-semibold">
                                Malaysian · Sing · Thai · Western
                            </div>
                        </div>
                    </Link>

                    <nav className="flex items-center gap-1">
                        <Link
                            to="/"
                            data-testid="nav-home"
                            className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-sm font-medium transition-colors ${
                                pathname === "/"
                                    ? "bg-brand-ink text-white"
                                    : "text-brand-gray hover:text-brand-ink"
                            }`}
                        >
                            <HomeIcon className="w-4 h-4" />
                            <span className="hidden sm:inline">Plan</span>
                        </Link>
                        <Link
                            to="/history"
                            data-testid="nav-history"
                            className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-sm font-medium transition-colors ${
                                pathname === "/history"
                                    ? "bg-brand-ink text-white"
                                    : "text-brand-gray hover:text-brand-ink"
                            }`}
                        >
                            <HistoryIcon className="w-4 h-4" />
                            <span className="hidden sm:inline">History</span>
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-5 md:px-8 pb-24">{children}</main>
        </div>
    );
}
