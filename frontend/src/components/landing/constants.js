export const APP_URL = "https://whatscooking-ai.preview.emergentagent.com";

export const HERO_IMAGE = "https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg";
export const SECONDARY_IMAGES = [
    "https://images.pexels.com/photos/4569049/pexels-photo-4569049.jpeg",
    "https://images.pexels.com/photos/35873820/pexels-photo-35873820.jpeg",
    "https://images.pexels.com/photos/1907244/pexels-photo-1907244.jpeg",
];

export const revealVariants = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
};
