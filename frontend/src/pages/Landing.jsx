import Nav from "@/components/landing/Nav";
import Hero from "@/components/landing/Hero";
import Problem from "@/components/landing/Problem";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import AsianKitchens from "@/components/landing/AsianKitchens";
import WeekPlan from "@/components/landing/WeekPlan";
import Testimonials from "@/components/landing/Testimonials";
import FAQ from "@/components/landing/FAQ";
import FinalCTA from "@/components/landing/FinalCTA";
import Footer from "@/components/landing/Footer";

export default function Landing() {
    return (
        <main data-testid="landing-page" className="bg-brand-cream text-brand-ink font-sans">
            <Nav />
            <Hero />
            <Problem />
            <Features />
            <HowItWorks />
            <AsianKitchens />
            <WeekPlan />
            <Testimonials />
            <FAQ />
            <FinalCTA />
            <Footer />
        </main>
    );
}
