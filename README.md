# 🍜 Makan Makan - Lunch Decision Wheel 🍜

**Cannot decide lunch? Let the wheel choose lah!**

## What is Makan Makan?

Makan Makan is a fun, colorful web app designed to help office workers and teams decide where to have lunch together. Instead of endless debates, users spin the wheel and let fate decide!

The app intelligently filters lunch options based on:
- **Weather** ☀️ / 🌧️ / 🔥 / ☁️
- **Craving** 🌶️ / 🍜 / ☕ / 🏬 / 🔥 / 🍗 / 🛵
- **Carpool availability** 🚗 / 🚶
- **Group size** 👤 / 👥 / 👥👥 / 👥👥👥

## Features

✨ **Interactive Spinning Wheel** - Animated wheel with smooth spinning mechanics

🎨 **Colorful UI** - Bright, playful design optimized for office workers

🧠 **Smart Filtering** - Intelligent logic to recommend suitable lunch spots

📤 **Easy Sharing** - Share results via WhatsApp, Telegram, or clipboard

📱 **Mobile Responsive** - Works great on desktop and mobile devices

🎉 **Fun Messages** - Randomly generated cheerful messages to celebrate lunch decisions

## How to Use

1. **Open the app** - Launch `index.html` in your browser
2. **Select preferences**:
   - Choose today's weather
   - Pick your craving
   - Indicate carpool availability
   - Select group size
3. **Spin the wheel** - Click the big button and watch the magic happen
4. **Get your result** - See where the wheel decides you should eat
5. **Share with colleagues** - Let your team know where lunch is happening
6. **Spin again** - Change preferences or spin again from the same filtered list

## Files

- **index.html** - Main HTML structure
- **styles.css** - All styling and animations
- **data.js** - Lunch places database and configuration
- **script.js** - Logic for filtering, wheel spinning, and interactions
- **README.md** - This file

## Lunch Places Database

The app includes 18 lunch locations across Singapore:

### Sheltered with Aircon 🌬️
- Purple Thai Food
- Thaikha Havelock
- Tiong Bharu Plaza
- Great World City
- Koufu @ Dawson Place

### Sheltered without Aircon ☔
- Mice Place
- Tiong Bharu Market
- Mee Soto Kopitiam
- Tiong Bharu HDB Kopitiam
- Margaret Drive Hawker Center

### Non-Sheltered (Outdoor) 🌞
- Bukit Merah Hawker Center
- Zion Road Hawker Center
- Havelock Hawker Center
- Tian Fu Ren Jia Mala
- Outram Kampong Chicken Rice

### Walking Distance 🚶
- Valley Point
- Beo Crescent Hawker Centre
- Purple Thai Food

### Delivery 🛵
- Grab Delivery

## Filtering Logic

### Weather-Based Filtering
- **Rainy**: Prioritizes sheltered locations and delivery
- **Very Hot**: Prioritizes aircon and malls
- **Sunny/Cloudy**: Includes all suitable options

### Carpool Logic
- **With car**: All options available
- **No car**: Only walking distance or delivery

### Craving Logic
- Specific cuisine preferences filter to matching restaurants
- "Anything" option includes all suitable places

### Group Size Logic
- **Large groups (7+ pax)**: Only spacious, group-friendly venues
- **Smaller groups**: All suitable options available

## Customization

### Add New Lunch Places

Edit `data.js` and add to the `LUNCH_PLACES` array:

```javascript
{
    id: 19,
    name: 'Your Restaurant Name',
    category: 'thai',  // or 'hawker', 'kopitiam', 'mall', etc.
    emoji: '🌶️',
    tags: ['thai', 'aircon', 'sheltered', 'carpark'],
    description: 'Description of the place'
}
```

### Modify Fun Messages

Edit the `FUN_MESSAGES` array in `data.js`:

```javascript
const FUN_MESSAGES = [
    'Your custom message here!',
    // ... more messages
];
```

### Change Colors

Edit `styles.css` to modify the color scheme. Key gradient colors are used throughout:
- Primary: `#ff6b6b` (red)
- Secondary: `#ffa500` (orange)
- Accent: `#ffd700` (gold)
- Tertiary: `#4ecdc4` (teal)

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Android)

## License

Feel free to use and modify for your team!

## Enjoy!

Happy lunch decisions! 🍽️✨
