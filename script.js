// Game State
let gameState = {
    clicks: 0,
    clickPower: 1,
    autoClicksPerSecond: 0,
    upgrades: {
        1: { owned: 0, baseCost: 10, multiplier: 1.15, clickPower: 1 },
        2: { owned: 0, baseCost: 50, multiplier: 1.15, autoClicks: 1 },
        3: { owned: 0, baseCost: 100, multiplier: 1.15, clickPower: 2 },
        4: { owned: 0, baseCost: 200, multiplier: 1.15, autoClicks: 5 },
        5: { owned: 0, baseCost: 500, multiplier: 1.15, clickPower: 4 },
        6: { owned: 0, baseCost: 1000, multiplier: 1.15, autoClicks: 20 }
    },
    achievements: {
        1: false,
        2: false,
        3: false,
        4: false
    }
};

// Load game state from localStorage
function loadGame() {
    const saved = localStorage.getItem('clickGameState');
    if (saved) {
        gameState = JSON.parse(saved);
        updateDisplay();
    }
}

// Save game state to localStorage
function saveGame() {
    localStorage.setItem('clickGameState', JSON.stringify(gameState));
}

// Handle clicking
document.getElementById('clickButton').addEventListener('click', () => {
    gameState.clicks += gameState.clickPower;
    checkAchievements();
    updateDisplay();
    saveGame();
    createClickEffect();
});

// Create click effect animation
function createClickEffect() {
    const button = document.getElementById('clickButton');
    const effect = document.createElement('div');
    effect.style.position = 'absolute';
    effect.style.pointerEvents = 'none';
    effect.style.left = button.offsetLeft + button.offsetWidth / 2 + 'px';
    effect.style.top = button.offsetTop + 'px';
    effect.style.color = '#667eea';
    effect.style.fontSize = '2em';
    effect.style.fontWeight = 'bold';
    effect.style.animation = 'floatUp 1s ease-out';
    effect.textContent = '+' + gameState.clickPower;
    document.body.appendChild(effect);
    setTimeout(() => effect.remove(), 1000);
}

// Add animation
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        0% {
            opacity: 1;
            transform: translateY(0);
        }
        100% {
            opacity: 0;
            transform: translateY(-50px);
        }
    }
`;
document.head.appendChild(style);

// Buy upgrade
function buyUpgrade(upgradeId) {
    const upgrade = gameState.upgrades[upgradeId];
    const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.multiplier, upgrade.owned));
    
    if (gameState.clicks >= cost) {
        gameState.clicks -= cost;
        upgrade.owned++;
        
        // Apply upgrade effects
        if (upgrade.clickPower) {
            gameState.clickPower += upgrade.clickPower;
        }
        if (upgrade.autoClicks) {
            gameState.autoClicksPerSecond += upgrade.autoClicks;
        }
        
        checkAchievements();
        updateDisplay();
        saveGame();
    } else {
        alert('Not enough clicks!');
    }
}

// Calculate upgrade cost
function getUpgradeCost(upgradeId) {
    const upgrade = gameState.upgrades[upgradeId];
    return Math.floor(upgrade.baseCost * Math.pow(upgrade.multiplier, upgrade.owned));
}

// Update display
function updateDisplay() {
    document.getElementById('clickCount').textContent = formatNumber(gameState.clicks);
    document.getElementById('cpsCount').textContent = gameState.autoClicksPerSecond;
    
    // Update upgrade buttons and costs
    for (let i = 1; i <= 6; i++) {
        const cost = getUpgradeCost(i);
        document.getElementById('cost' + i).textContent = formatNumber(cost);
        const button = document.querySelector(`#upgrade${i} button`);
        button.disabled = gameState.clicks < cost;
    }
}

// Format large numbers
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(2) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(2) + 'K';
    }
    return num.toString();
}

// Check achievements
function checkAchievements() {
    const achievements = [
        { id: 1, requirement: 1 },
        { id: 2, requirement: 100 },
        { id: 3, requirement: 1000 },
        { id: 4, requirement: 1000000 }
    ];
    
    achievements.forEach(ach => {
        if (gameState.clicks >= ach.requirement && !gameState.achievements[ach.id]) {
            gameState.achievements[ach.id] = true;
            document.getElementById('ach' + ach.id).classList.add('unlocked');
        }
    });
}

// Reset game
document.getElementById('resetButton').addEventListener('click', () => {
    if (confirm('Are you sure you want to reset the game? This cannot be undone!')) {
        localStorage.removeItem('clickGameState');
        location.reload();
    }
});

// Auto clicker loop
setInterval(() => {
    if (gameState.autoClicksPerSecond > 0) {
        gameState.clicks += gameState.autoClicksPerSecond;
        checkAchievements();
        updateDisplay();
        saveGame();
    }
}, 1000);

// Initialize game
loadGame();
updateDisplay();