let currentFilteredPlaces = [];
let isSpinning = false;
let selectedResult = null;

// Navigation functions
function goToPreferences() {
    showPage('preferences');
}

function backToLanding() {
    showPage('landing');
    resetPreferences();
}

function goToWheel() {
    const weather = document.getElementById('weather').value;
    const craving = document.getElementById('craving').value;
    const carpool = document.getElementById('carpool').value;
    const groupSize = document.getElementById('group-size').value;

    if (!weather || !craving || !carpool || !groupSize) {
        alert('Please select all preferences before spinning!');
        return;
    }

    // Filter places based on preferences
    currentFilteredPlaces = filterLunchPlaces({
        weather,
        craving,
        carpool,
        groupSize
    });

    if (currentFilteredPlaces.length === 0) {
        alert('No lunch options available for your preferences. Try adjusting them!');
        return;
    }

    showPage('wheel');
    setTimeout(() => {
        drawWheel();
    }, 100);
}

function spinAgain() {
    showPage('wheel');
    setTimeout(() => {
        drawWheel();
    }, 100);
}

function showPage(pageName) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));

    // Show selected page
    document.getElementById(pageName).classList.add('active');
}

function resetPreferences() {
    document.getElementById('weather').value = '';
    document.getElementById('craving').value = '';
    document.getElementById('carpool').value = '';
    document.getElementById('group-size').value = '';
}

// Filter logic
function filterLunchPlaces(preferences) {
    let filtered = [...LUNCH_PLACES];

    // Weather filtering
    if (preferences.weather === 'rainy') {
        // Prioritize sheltered with aircon, then sheltered without, then walking, then delivery
        filtered = filtered.filter(place => 
            place.tags.includes('aircon') || 
            place.tags.includes('walking') || 
            place.tags.includes('delivery') ||
            (place.tags.includes('sheltered') && !place.tags.includes('outdoor'))
        );
    } else if (preferences.weather === 'very-hot') {
        // Only aircon places and delivery
        filtered = filtered.filter(place => 
            place.tags.includes('aircon') || 
            place.tags.includes('delivery') ||
            place.tags.includes('mall')
        );
    }

    // Carpool filtering
    if (preferences.carpool === 'no') {
        // Only walking distance or delivery
        filtered = filtered.filter(place => 
            place.tags.includes('walking') || 
            place.tags.includes('delivery') ||
            place.name === 'Valley Point' ||
            place.name === 'Beo Crescent Hawker Centre'
        );
    }

    // Craving filtering
    if (preferences.craving !== 'anything') {
        let cravingFiltered = filtered.filter(place => {
            switch (preferences.craving) {
                case 'thai':
                    return place.tags.includes('thai');
                case 'hawker':
                    return place.tags.includes('hawker');
                case 'kopitiam':
                    return place.tags.includes('kopitiam');
                case 'mall':
                    return place.tags.includes('mall');
                case 'mala':
                    return place.tags.includes('mala');
                case 'chicken-rice':
                    return place.tags.includes('chicken-rice');
                case 'delivery':
                    return place.tags.includes('delivery');
                default:
                    return true;
            }
        });
        
        // If craving filter results in options, use it; otherwise keep all
        if (cravingFiltered.length > 0) {
            filtered = cravingFiltered;
        }
    }

    // Group size filtering
    if (preferences.groupSize === '7+') {
        // Only large group friendly places
        filtered = filtered.filter(place => 
            place.tags.includes('large-group') ||
            place.tags.includes('delivery')
        );
    }

    return filtered.length > 0 ? filtered : LUNCH_PLACES;
}

// Wheel drawing and spinning
function drawWheel() {
    const canvas = document.getElementById('wheelCanvas');
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 180;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw segments
    const segmentAngle = (2 * Math.PI) / currentFilteredPlaces.length;
    const colors = ['#ff6b6b', '#ffa500', '#ffd700', '#4ecdc4', '#ff69b4', '#95e1d3'];

    currentFilteredPlaces.forEach((place, index) => {
        const startAngle = index * segmentAngle;
        const endAngle = (index + 1) * segmentAngle;

        // Draw segment
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = colors[index % colors.length];
        ctx.fill();

        // Draw border
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw text
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + segmentAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'white';
        ctx.font = 'bold 14px Arial';
        ctx.fillText(place.emoji, radius - 20, 5);
        ctx.font = 'bold 11px Arial';
        ctx.fillText(place.name, radius - 35, 5);
        ctx.restore();
    });

    // Draw center circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 3;
    ctx.stroke();
}

function spinWheel() {
    if (isSpinning || currentFilteredPlaces.length === 0) return;

    isSpinning = true;
    const spinBtn = document.getElementById('spinBtn');
    spinBtn.disabled = true;

    // Show loading message
    const loadingText = document.getElementById('loading-text');
    loadingText.textContent = LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)];

    // Random spin duration and rotations
    const totalRotations = Math.floor(Math.random() * 5) + 5;
    const randomFinalAngle = Math.random() * 360;
    const spinDuration = 4000;

    // Animate the wheel
    const canvas = document.getElementById('wheelCanvas');
    const startTime = Date.now();
    const finalRotation = totalRotations * 360 + randomFinalAngle;

    function animate() {
        const currentTime = Date.now();
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / spinDuration, 1);

        // Ease-out function
        const easeProgress = 1 - Math.pow(1 - progress, 3);

        canvas.style.transform = `rotate(${finalRotation * easeProgress}deg)`;

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // Get the selected result
            const segmentAngle = 360 / currentFilteredPlaces.length;
            const normalizedAngle = (360 - (finalRotation % 360)) % 360;
            const selectedIndex = Math.floor(normalizedAngle / segmentAngle) % currentFilteredPlaces.length;

            selectedResult = currentFilteredPlaces[selectedIndex];

            // Show result
            setTimeout(() => {
                showResult();
            }, 500);
        }
    }

    animate();
}

function showResult() {
    isSpinning = false;
    document.getElementById('loading-text').textContent = '';
    document.getElementById('spinBtn').disabled = false;

    if (!selectedResult) return;

    // Populate result
    document.getElementById('resultEmoji').textContent = selectedResult.emoji;
    document.getElementById('resultPlace').textContent = selectedResult.name;
    document.getElementById('resultReason').textContent = generateReason(selectedResult);
    document.getElementById('resultMessage').textContent = FUN_MESSAGES[Math.floor(Math.random() * FUN_MESSAGES.length)];

    // Generate and show badges
    const badgesContainer = document.getElementById('resultBadges');
    badgesContainer.innerHTML = '';
    const badgeTexts = generateBadges(selectedResult);
    badgeTexts.forEach(badgeText => {
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = badgeText;
        badgesContainer.appendChild(badge);
    });

    // Show confetti
    createConfetti();

    // Navigate to result page
    showPage('result');
}

function generateReason(place) {
    const reasons = [
        `Perfect spot for your lunch vibes!`,
        `The wheel has spoken, and it chose wisely!`,
        `Great choice that matches your preferences!`,
        `This place is going to hit different today!`,
        `Your team is going to love this one!`,
        `Trust the wheel, it knows what's best!`
    ];
    return reasons[Math.floor(Math.random() * reasons.length)];
}

function generateBadges(place) {
    const badges = [];
    if (place.tags.includes('aircon')) badges.push('🌬️ Aircon');
    if (place.tags.includes('sheltered')) badges.push('☔ Sheltered');
    if (place.tags.includes('group-friendly')) badges.push('👥 Group Friendly');
    if (place.tags.includes('affordable')) badges.push('💰 Affordable');
    if (place.tags.includes('delivery')) badges.push('🛵 Delivery');
    if (place.tags.includes('walking')) badges.push('🚶 Walking Distance');
    return badges.slice(0, 4);
}

function createConfetti() {
    const container = document.getElementById('confetti');
    container.innerHTML = '';

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = ['#ff6b6b', '#ffa500', '#ffd700', '#4ecdc4', '#ff69b4'][Math.floor(Math.random() * 5)];
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        container.appendChild(confetti);
    }

    setTimeout(() => {
        container.innerHTML = '';
    }, 3500);
}

// Share functionality
function shareResult() {
    if (!selectedResult) return;

    const shareText = `Today's Makan Makan lunch pick is: ${selectedResult.name}! Who's joining? 🍜`;

    // Check if native share is available
    if (navigator.share) {
        navigator.share({
            title: 'Makan Makan Lunch Pick',
            text: shareText
        }).catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback to copy
        const options = [
            'Copy to clipboard',
            'WhatsApp',
            'Telegram'
        ];

        const choice = prompt(
            `Share options:\n1. Copy to clipboard\n2. WhatsApp\n3. Telegram\n\nEnter the number of your choice:`,
            '1'
        );

        if (choice === '1') {
            navigator.clipboard.writeText(shareText);
            alert('Copied to clipboard!');
        } else if (choice === '2') {
            const whatsappURL = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
            window.open(whatsappURL, '_blank');
        } else if (choice === '3') {
            const telegramURL = `https://t.me/share/url?url=lunch&text=${encodeURIComponent(shareText)}`;
            window.open(telegramURL, '_blank');
        }
    }
}

// Initialize
window.addEventListener('load', () => {
    showPage('landing');
});