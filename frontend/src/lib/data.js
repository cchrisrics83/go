export const DIETS = [
    { id: "halal", label: "Halal", emoji: "🕌" },
    { id: "vegetarian", label: "Vegetarian", emoji: "🥬" },
    { id: "no-carb", label: "No carb", emoji: "🚫🍚" },
    { id: "kids-friendly", label: "Kids-friendly", emoji: "🧒" },
    { id: "meat-feast", label: "Meat feast", emoji: "🍖" },
];

export const CUISINES = [
    { id: "malaysian", label: "Malaysian", emoji: "🇲🇾" },
    { id: "singaporean", label: "Singaporean", emoji: "🇸🇬" },
    { id: "thai", label: "Thai", emoji: "🇹🇭" },
    { id: "western", label: "Western", emoji: "🍝" },
];

export const DAY_OPTIONS = [
    { value: 1, label: "1 day", sub: "Tonight only — 3 mains + 1 soup" },
    { value: 5, label: "5 days", sub: "Mon–Fri, one shopping run" },
    { value: 7, label: "7 days", sub: "Whole week planned" },
];

export const CATEGORIES = [
    {
        id: "vegetables",
        label: "Vegetables",
        emoji: "🥬",
        items: [
            { name: "garlic", emoji: "🧄" },
            { name: "onion", emoji: "🧅" },
            { name: "potato", emoji: "🥔" },
            { name: "carrot", emoji: "🥕" },
            { name: "tomato", emoji: "🍅" },
            { name: "spring onion", emoji: "🌱" },
            { name: "dry shrimp", emoji: "🦐" },
            { name: "dry mushroom", emoji: "🍄" },
            { name: "rice", emoji: "🍚" },
            { name: "chili padi", emoji: "🌶️" },
            { name: "raddish", emoji: "⚪" },
            { name: "broccoli", emoji: "🥦" },
            { name: "green leaf vegetables", emoji: "🥬" },
            { name: "bitter gourd", emoji: "🥒" },
            { name: "beancurd", emoji: "🧊" },
            { name: "fried beancurd skin", emoji: "🟡" },
            { name: "eggplant", emoji: "🍆" },
            { name: "pumpkin", emoji: "🎃" },
            { name: "petai", emoji: "🫘" },
            { name: "parsley", emoji: "🌿" },
            { name: "ginger", emoji: "🫚" },
        ],
    },
    {
        id: "seafood-meat",
        label: "Seafood & Meat",
        emoji: "🍗",
        items: [
            { name: "chicken", emoji: "🍗" },
            { name: "pork ribs", emoji: "🥩" },
            { name: "pork cube", emoji: "🐖" },
            { name: "fish", emoji: "🐟" },
            { name: "prawn", emoji: "🦐" },
            { name: "crab", emoji: "🦀" },
            { name: "lobster", emoji: "🦞" },
            { name: "clam", emoji: "🐚" },
            { name: "bacon", emoji: "🥓" },
            { name: "eggs", emoji: "🥚" },
            { name: "century eggs", emoji: "🥚" },
            { name: "ham", emoji: "🍖" },
            { name: "duck", emoji: "🦆" },
            { name: "lamb", emoji: "🐑" },
            { name: "beef", emoji: "🐄" },
        ],
    },
    {
        id: "soup",
        label: "Soup Ingredients",
        emoji: "🍲",
        items: [
            { name: "pork ribs (soup)", emoji: "🥩" },
            { name: "chicken (soup)", emoji: "🍗" },
            { name: "lotus root", emoji: "🪷" },
            { name: "old cucumber", emoji: "🥒" },
            { name: "white raddish", emoji: "⚪" },
            { name: "red dates", emoji: "🔴" },
            { name: "dry cuttlefish", emoji: "🦑" },
            { name: "dry scallop", emoji: "🐚" },
            { name: "goji berries", emoji: "🟠" },
            { name: "chinese herbs", emoji: "🌿" },
            { name: "bak kut teh mix", emoji: "🌰" },
            { name: "white pepper soup mix", emoji: "⚪" },
            { name: "miso paste", emoji: "🥣" },
            { name: "curry paste (soup)", emoji: "🍛" },
            { name: "tom yum paste", emoji: "🌶️" },
        ],
    },
    {
        id: "canned-dry",
        label: "Canned & Dry Food",
        emoji: "🥫",
        items: [
            { name: "honey", emoji: "🍯" },
            { name: "butter", emoji: "🧈" },
            { name: "cheese", emoji: "🧀" },
            { name: "canned sardine", emoji: "🥫" },
            { name: "canned braised pork leg", emoji: "🥫" },
            { name: "canned curry chicken", emoji: "🥫" },
            { name: "instant noodle", emoji: "🍜" },
            { name: "pasta", emoji: "🍝" },
            { name: "tau pok", emoji: "🟡" },
            { name: "beancurd skin", emoji: "🟨" },
            { name: "beehoon", emoji: "🍜" },
            { name: "tanghoon", emoji: "🍜" },
            { name: "black bean", emoji: "🫘" },
            { name: "red bean", emoji: "🫘" },
            { name: "black fungus", emoji: "🖤" },
        ],
    },
];

export const PANTRY_DEFAULTS = [
    "cooking oil",
    "soya sauce",
    "dark soya sauce",
    "sesame oil",
    "olive oil",
    "sugar",
    "salt",
    "pepper",
    "black pepper",
    "oyster sauce",
    "chicken rice paste",
    "sichuan mala paste",
    "curry paste",
    "fermented beancurd paste",
];

export function pickRandom(list, n) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(n, copy.length));
}
