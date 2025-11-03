// Utility Functions for CryptoTrade Pro

// Format large numbers with appropriate suffixes
function formatNumber(num) {
    if (num === null || num === undefined) return '--';
    if (Math.abs(num) >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (Math.abs(num) >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (Math.abs(num) >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (Math.abs(num) >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
}

// Format price values
function formatPrice(price) {
    if (price === null || price === undefined) return '--';
    
    if (price >= 1000) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
    } else if (price >= 1) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
    } else {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 4,
            maximumFractionDigits: 6
        }).format(price);
    }
}

// Format percentage changes
function formatPercentage(change) {
    if (change === null || change === undefined) return '--';
    const sign = change >= 0 ? '+' : '';
    return sign + change.toFixed(2) + '%';
}

// Get time ago string
function getTimeAgo(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;
    
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
}

// Create coin icon
function createCoinIcon(coinId, size = '32px') {
    const colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57',
        '#FF9FF3', '#54A0FF', '#5F27CD', '#00D2D3', '#FF9F43',
        '#10AC84', '#EE5A24', '#0ABDE3', '#C44569', '#40407A'
    ];
    
    const hash = coinId.split('').reduce((a, b) => {
        a = ((a << 5) - a) + b.charCodeAt(0);
        return a & a;
    }, 0);
    
    const color = colors[Math.abs(hash) % colors.length];
    
    return `<div class="coin-icon" style="background: ${color}20; border: 2px solid ${color}; width: ${size}; height: ${size}; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: ${size === '24px' ? '10px' : '12px'};">
        ${coinId.substring(0, 2).toUpperCase()}
    </div>`;
}

// Generate sparkline data points (simple implementation)
function generateSparkline(data) {
    if (!data || data.length === 0) return '';
    
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min;
    
    if (range === 0) return '';
    
    const points = data.map((value, index) => {
        const x = (index / (data.length - 1)) * 100;
        const y = ((max - value) / range) * 100;
        return `${x},${y}`;
    }).join(' ');
    
    return `<svg width="60" height="30" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2"/>
    </svg>`;
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// Calculate confidence score based on multiple factors
function calculateConfidence(indicators) {
    const { rsi, macd, sma, volume } = indicators;
    let confidence = 50; // Base confidence
    
    // RSI signal
    if (rsi <= 30) confidence += 15; // Oversold - bullish
    else if (rsi >= 70) confidence -= 15; // Overbought - bearish
    else confidence += 5; // Neutral
    
    // MACD signal
    if (macd.signal === 'bullish') confidence += 20;
    else if (macd.signal === 'bearish') confidence -= 20;
    
    // SMA trend
    if (sma.trend === 'bullish') confidence += 15;
    else if (sma.trend === 'bearish') confidence -= 15;
    
    // Volume confirmation
    if (volume.isHigh) confidence += 10;
    
    // Cap confidence between 0 and 100
    return Math.max(0, Math.min(100, confidence));
}

// Generate random trend prediction
function generateTrendPrediction(days = 7) {
    const trends = ['bullish', 'bearish', 'neutral'];
    const trend = trends[Math.floor(Math.random() * trends.length)];
    
    const ranges = {
        bullish: [5, 25],
        bearish: [-25, -5],
        neutral: [-5, 5]
    };
    
    const [min, max] = ranges[trend];
    const change = min + Math.random() * (max - min);
    
    return {
        trend,
        expectedChange: change,
        confidence: Math.floor(Math.random() * 30) + 70 // 70-100%
    };
}

// Market sentiment analysis
function analyzeSentiment(data) {
    // Simulated sentiment analysis
    const fearGreedScore = Math.floor(Math.random() * 100);
    let sentiment;
    
    if (fearGreedScore <= 25) sentiment = 'Extreme Fear';
    else if (fearGreedScore <= 45) sentiment = 'Fear';
    else if (fearGreedScore <= 55) sentiment = 'Neutral';
    else if (fearGreedScore <= 75) sentiment = 'Greed';
    else sentiment = 'Extreme Greed';
    
    return {
        fearGreedIndex: fearGreedScore,
        fearGreedLabel: sentiment,
        socialVolume: Math.floor(Math.random() * 50000) + 10000,
        newsSentiment: ['Positive', 'Negative', 'Neutral'][Math.floor(Math.random() * 3)]
    };
}

// Sort data by key
function sortData(data, key, ascending = false) {
    return data.sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];
        
        if (typeof aVal === 'string') {
            return ascending ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        
        return ascending ? aVal - bVal : bVal - aVal;
    });
}

// Get top gainers and losers
function getMarketMovers(coins) {
    const gainers = coins
        .filter(coin => coin.price_change_percentage_24h > 0)
        .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
        .slice(0, 5);
    
    const losers = coins
        .filter(coin => coin.price_change_percentage_24h < 0)
        .sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h)
        .slice(0, 5);
    
    return { gainers, losers };
}

// Color classes
function getChangeColorClass(change) {
    if (change > 0) return 'positive';
    if (change < 0) return 'negative';
    return 'neutral';
}

// Create signal strength indicator
function createSignalStrength(confidence) {
    let strength, color;
    
    if (confidence >= 80) {
        strength = 'Strong';
        color = 'var(--success)';
    } else if (confidence >= 60) {
        strength = 'Moderate';
        color = 'var(--warning)';
    } else {
        strength = 'Weak';
        color = 'var(--error)';
    }
    
    return { strength, color };
}

// Animation helpers
function animateNumber(element, start, end, duration = 1000) {
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = start + (end - start) * easeOutQuart(progress);
        element.textContent = Math.round(current);
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

function easeOutQuart(t) {
    return 1 - (--t) * t * t * t;
}

// Pulse animation for price updates
function pulsePriceUpdate(element, isPositive) {
    element.classList.remove('pulse-green', 'pulse-red');
    
    // Force reflow
    element.offsetHeight;
    
    if (isPositive) {
        element.classList.add('pulse-green');
    } else {
        element.classList.add('pulse-red');
    }
    
    // Remove class after animation
    setTimeout(() => {
        element.classList.remove('pulse-green', 'pulse-red');
    }, 500);
}

// Export utilities for use in other modules
window.CryptoUtils = {
    formatNumber,
    formatPrice,
    formatPercentage,
    getTimeAgo,
    createCoinIcon,
    generateSparkline,
    debounce,
    throttle,
    calculateConfidence,
    generateTrendPrediction,
    analyzeSentiment,
    sortData,
    getMarketMovers,
    getChangeColorClass,
    createSignalStrength,
    animateNumber,
    pulsePriceUpdate,
    easeOutQuart
};