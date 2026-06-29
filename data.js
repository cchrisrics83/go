// All lunch places with their properties
const LUNCH_PLACES = [
    {
        id: 1,
        name: 'Purple Thai Food',
        category: 'thai',
        emoji: '🌶️',
        tags: ['thai', 'aircon', 'sheltered', 'carpark', 'group-friendly'],
        description: 'Spicy Thai dishes with authentic flavours'
    },
    {
        id: 2,
        name: 'Thaikha Havelock',
        category: 'thai',
        emoji: '🌶️',
        tags: ['thai', 'aircon', 'sheltered', 'carpark', 'group-friendly'],
        description: 'Traditional Thai cuisine in a cosy setting'
    },
    {
        id: 3,
        name: 'Tiong Bharu Plaza',
        category: 'mall',
        emoji: '🏬',
        tags: ['mall', 'aircon', 'sheltered', 'carpark', 'group-friendly', 'large-group'],
        description: 'Multiple food options in air-conditioned mall'
    },
    {
        id: 4,
        name: 'Great World City',
        category: 'mall',
        emoji: '🏬',
        tags: ['mall', 'aircon', 'sheltered', 'carpark', 'group-friendly', 'large-group'],
        description: 'Diverse dining options, very group-friendly'
    },
    {
        id: 5,
        name: 'Koufu @ Dawson Place',
        category: 'mall',
        emoji: '🏬',
        tags: ['mall', 'aircon', 'sheltered', 'carpark', 'group-friendly', 'large-group'],
        description: 'Modern food court with many cuisines'
    },
    {
        id: 6,
        name: 'Mice Place',
        category: 'kopitiam',
        emoji: '☕',
        tags: ['kopitiam', 'sheltered', 'carpark', 'affordable'],
        description: 'Classic kopitiam with local breakfast items'
    },
    {
        id: 7,
        name: 'Tiong Bharu Market',
        category: 'hawker',
        emoji: '🍜',
        tags: ['hawker', 'sheltered', 'carpark', 'affordable', 'group-friendly', 'large-group'],
        description: 'Popular hawker market with many stalls'
    },
    {
        id: 8,
        name: 'Mee Soto Kopitiam',
        category: 'kopitiam',
        emoji: '☕',
        tags: ['kopitiam', 'sheltered', 'carpark', 'affordable'],
        description: 'Famous for mee soto, cosy kopitiam vibes'
    },
    {
        id: 9,
        name: 'Tiong Bharu HDB Kopitiam',
        category: 'kopitiam',
        emoji: '☕',
        tags: ['kopitiam', 'sheltered', 'carpark', 'affordable'],
        description: 'Traditional HDB kopitiam atmosphere'
    },
    {
        id: 10,
        name: 'Margaret Drive Hawker Center',
        category: 'hawker',
        emoji: '🍜',
        tags: ['hawker', 'sheltered', 'carpark', 'affordable', 'group-friendly', 'large-group'],
        description: 'Large hawker center with variety'
    },
    {
        id: 11,
        name: 'Bukit Merah Hawker Center',
        category: 'hawker',
        emoji: '🍜',
        tags: ['hawker', 'outdoor', 'carpark', 'affordable', 'group-friendly', 'large-group'],
        description: 'Open-air hawker center, local favourites'
    },
    {
        id: 12,
        name: 'Zion Road Hawker Center',
        category: 'hawker',
        emoji: '🍜',
        tags: ['hawker', 'outdoor', 'carpark', 'affordable', 'group-friendly', 'large-group'],
        description: 'Popular hawker spot with unique stalls'
    },
    {
        id: 13,
        name: 'Havelock Hawker Center',
        category: 'hawker',
        emoji: '🍜',
        tags: ['hawker', 'outdoor', 'carpark', 'affordable', 'group-friendly', 'large-group'],
        description: 'Reliable hawker center with good food'
    },
    {
        id: 14,
        name: 'Tian Fu Ren Jia Mala',
        category: 'mala',
        emoji: '🔥',
        tags: ['mala', 'chinese', 'spicy', 'sheltered', 'carpark', 'affordable'],
        description: 'Fiery mala hotpot experience'
    },
    {
        id: 15,
        name: 'Outram Kampong Chicken Rice',
        category: 'chicken-rice',
        emoji: '🍗',
        tags: ['chicken-rice', 'hawker', 'outdoor', 'carpark', 'affordable'],
        description: 'Famous chicken rice, always crowded'
    },
    {
        id: 16,
        name: 'Valley Point',
        category: 'mall',
        emoji: '🏬',
        tags: ['mall', 'aircon', 'walking', 'group-friendly', 'large-group'],
        description: 'Shopping mall nearby, great for walking'
    },
    {
        id: 17,
        name: 'Beo Crescent Hawker Centre',
        category: 'hawker',
        emoji: '🍜',
        tags: ['hawker', 'walking', 'affordable', 'group-friendly'],
        description: 'Walking distance hawker, diverse options'
    },
    {
        id: 18,
        name: 'Grab Delivery',
        category: 'delivery',
        emoji: '🛵',
        tags: ['delivery', 'convenient', 'any-location'],
        description: 'Any restaurant delivered to office'
    }
];

// Fun messages to display after result
const FUN_MESSAGES = [
    'Steady lah, lunch settled!',
    'No more debating, wheel has spoken.',
    'Hungry already? Let\'s go!',
    'Today confirm makan here.',
    'Boss also cannot argue with the wheel.',
    'Decision made. Time to chope seat!',
    'Lunch problem solved.',
    'The makan gods have decided.',
    'Lunchtime legend incoming!',
    'Your taste buds will thank you.',
    'Get ready to feast!',
    'Fortune favours the hungry!'
];

// Loading messages
const LOADING_MESSAGES = [
    'Checking weather and cravings…',
    'Finding the best makan spot…',
    'The wheel is deciding…',
    'Lunch fate loading…',
    'Consulting the makan gods…',
    'Calculating optimal lunch…'
];