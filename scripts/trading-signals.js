// Trading Signals Module for CryptoTrade Pro
// Generates buy/sell/hold signals with confidence levels

class TradingSignals {
    constructor() {
        this.signals = new Map();
        this.lastUpdate = new Map();
    }

    // Generate trading signal for a cryptocurrency
    generateSignal(coin, analysis) {
        const coinId = coin.id;
        const currentPrice = coin.current_price;
        
        if (!analysis || !analysis.indicators) {
            return this.generateNeutralSignal(coin);
        }
        
        const { indicators, signals } = analysis;
        const { rsi, macd, bollinger, trend, volumeIndicators } = indicators;
        
        // Base signal from technical analysis
        let signal = signals.signal;
        let confidence = signals.confidence;
        let reasoning = [];
        
        // Add reasoning based on indicators
        if (rsi) {
            if (rsi < 30) {
                reasoning.push(`RSI indicates oversold condition (${rsi.toFixed(1)})`);
            } else if (rsi > 70) {
                reasoning.push(`RSI indicates overbought condition (${rsi.toFixed(1)})`);
            }
        }
        
        if (macd) {
            if (macd.signal === 'bullish') {
                reasoning.push(`MACD shows bullish momentum`);
            } else if (macd.signal === 'bearish') {
                reasoning.push(`MACD shows bearish momentum`);
            }
        }
        
        if (bollinger) {
            if (bollinger.position === 'lower') {
                reasoning.push(`Price near lower Bollinger Band`);
            } else if (bollinger.position === 'upper') {
                reasoning.push(`Price near upper Bollinger Band`);
            }
        }
        
        if (trend) {
            if (trend.overallTrend === 'bullish') {
                reasoning.push(`Short-term trend is bullish`);
            } else if (trend.overallTrend === 'bearish') {
                reasoning.push(`Short-term trend is bearish`);
            }
        }
        
        if (volumeIndicators) {
            if (volumeIndicators.isHigh) {
                reasoning.push(`High volume indicates strong interest`);
            }
        }
        
        // Adjust confidence based on price action
        const priceChange24h = coin.price_change_percentage_24h || 0;
        const volume24h = coin.total_volume || 0;
        const marketCap = coin.market_cap || 0;
        
        // Boost confidence for high volume coins
        if (volumeIndicators && volumeIndicators.volumeRatio > 2) {
            confidence += 10;
        }
        
        // Boost confidence for coins with significant price movements
        if (Math.abs(priceChange24h) > 10) {
            confidence += 5;
        }
        
        // Reduce confidence for very small market cap coins
        if (marketCap < 100000000) { // Less than 100M
            confidence -= 10;
        }
        
        // Cap confidence between 0 and 100
        confidence = Math.max(0, Math.min(100, confidence));
        
        // Create signal object
        const signalObj = {
            coinId: coinId,
            coinName: coin.name,
            coinSymbol: coin.symbol.toUpperCase(),
            signal: signal,
            confidence: confidence,
            currentPrice: currentPrice,
            priceChange24h: priceChange24h,
            marketCap: marketCap,
            volume24h: volume24h,
            reasoning: reasoning,
            timestamp: Date.now(),
            timeAgo: this.getTimeAgo(Date.now()),
            strength: this.getSignalStrength(confidence),
            targetPrice: this.calculateTargetPrice(currentPrice, signal, confidence),
            stopLoss: this.calculateStopLoss(currentPrice, signal, confidence),
            timeframe: '24h'
        };
        
        // Store signal
        this.signals.set(coinId, signalObj);
        this.lastUpdate.set(coinId, Date.now());
        
        return signalObj;
    }

    // Generate neutral signal for coins without sufficient analysis
    generateNeutralSignal(coin) {
        return {
            coinId: coin.id,
            coinName: coin.name,
            coinSymbol: coin.symbol.toUpperCase(),
            signal: 'hold',
            confidence: 50,
            currentPrice: coin.current_price,
            priceChange24h: coin.price_change_percentage_24h || 0,
            marketCap: coin.market_cap || 0,
            volume24h: coin.total_volume || 0,
            reasoning: ['Insufficient data for technical analysis'],
            timestamp: Date.now(),
            timeAgo: this.getTimeAgo(Date.now()),
            strength: 'moderate',
            targetPrice: coin.current_price,
            stopLoss: coin.current_price,
            timeframe: '24h'
        };
    }

    // Get signal strength description
    getSignalStrength(confidence) {
        if (confidence >= 80) return 'very_strong';
        if (confidence >= 70) return 'strong';
        if (confidence >= 60) return 'moderate';
        if (confidence >= 40) return 'weak';
        return 'very_weak';
    }

    // Calculate target price based on signal and confidence
    calculateTargetPrice(currentPrice, signal, confidence) {
        const confidenceMultiplier = confidence / 100;
        
        switch (signal) {
            case 'buy':
                // Target is higher based on confidence
                const buyMultiplier = 1 + (0.05 + (0.15 * confidenceMultiplier)); // 5-20% upside
                return currentPrice * buyMultiplier;
                
            case 'sell':
                // Target is lower based on confidence
                const sellMultiplier = 1 - (0.05 + (0.15 * confidenceMultiplier)); // 5-20% downside
                return currentPrice * sellMultiplier;
                
            default: // hold
                return currentPrice;
        }
    }

    // Calculate stop loss price
    calculateStopLoss(currentPrice, signal, confidence) {
        const confidenceMultiplier = confidence / 100;
        
        switch (signal) {
            case 'buy':
                // Stop loss below current price
                const buyStopLoss = 1 - (0.03 + (0.07 * confidenceMultiplier)); // 3-10% below
                return currentPrice * buyStopLoss;
                
            case 'sell':
                // Stop loss above current price
                const sellStopLoss = 1 + (0.03 + (0.07 * confidenceMultiplier)); // 3-10% above
                return currentPrice * sellStopLoss;
                
            default: // hold
                return currentPrice;
        }
    }

    // Get time ago string
    getTimeAgo(timestamp) {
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

    // Get all signals
    getAllSignals() {
        return Array.from(this.signals.values());
    }

    // Get signals by type
    getSignalsByType(signalType) {
        if (signalType === 'all') {
            return this.getAllSignals();
        }
        
        return this.getAllSignals().filter(signal => signal.signal === signalType);
    }

    // Get top signals by confidence
    getTopSignals(limit = 10, signalType = 'all') {
        let signals = this.getSignalsByType(signalType);
        
        // Sort by confidence and then by volume (for tie-breaking)
        signals.sort((a, b) => {
            if (b.confidence !== a.confidence) {
                return b.confidence - a.confidence;
            }
            return (b.volume24h || 0) - (a.volume24h || 0);
        });
        
        return signals.slice(0, limit);
    }

    // Update signals for a list of coins
    async updateSignals(coins, analysisData) {
        const updatedSignals = [];
        
        for (const coin of coins) {
            try {
                const analysis = analysisData.get(coin.id);
                const signal = this.generateSignal(coin, analysis);
                updatedSignals.push(signal);
            } catch (error) {
                console.error(`Failed to generate signal for ${coin.id}:`, error);
                
                // Generate neutral signal on error
                const neutralSignal = this.generateNeutralSignal(coin);
                updatedSignals.push(neutralSignal);
            }
        }
        
        return updatedSignals;
    }

    // Get market sentiment based on signals
    getMarketSentiment() {
        const signals = this.getAllSignals();
        
        if (signals.length === 0) {
            return {
                sentiment: 'neutral',
                buySignals: 0,
                sellSignals: 0,
                holdSignals: 0,
                totalSignals: 0,
                averageConfidence: 0
            };
        }
        
        const buySignals = signals.filter(s => s.signal === 'buy').length;
        const sellSignals = signals.filter(s => s.signal === 'sell').length;
        const holdSignals = signals.filter(s => s.signal === 'hold').length;
        const totalSignals = signals.length;
        
        const averageConfidence = signals.reduce((sum, s) => sum + s.confidence, 0) / totalSignals;
        
        let sentiment = 'neutral';
        if (buySignals > sellSignals * 1.5) {
            sentiment = 'bullish';
        } else if (sellSignals > buySignals * 1.5) {
            sentiment = 'bearish';
        } else if (buySignals > sellSignals) {
            sentiment = 'slightly_bullish';
        } else if (sellSignals > buySignals) {
            sentiment = 'slightly_bearish';
        }
        
        return {
            sentiment,
            buySignals,
            sellSignals,
            holdSignals,
            totalSignals,
            averageConfidence: Math.round(averageConfidence)
        };
    }

    // Generate signal summary for display
    generateSignalSummary(signal) {
        const timeAgo = this.getTimeAgo(signal.timestamp);
        const targetPrice = window.CryptoUtils.formatPrice(signal.targetPrice);
        const stopLoss = window.CryptoUtils.formatPrice(signal.stopLoss);
        const confidenceColor = this.getConfidenceColor(signal.confidence);
        
        return {
            ...signal,
            timeAgo,
            targetPriceFormatted: targetPrice,
            stopLossFormatted: stopLoss,
            confidenceColor,
            confidenceText: this.getConfidenceText(signal.confidence),
            reasoningText: signal.reasoning.join(', ')
        };
    }

    // Get confidence color for UI
    getConfidenceColor(confidence) {
        if (confidence >= 80) return '#16A34A'; // Green
        if (confidence >= 60) return '#D97706'; // Orange
        if (confidence >= 40) return '#6B7280'; // Gray
        return '#DC2626'; // Red
    }

    // Get confidence text description
    getConfidenceText(confidence) {
        if (confidence >= 90) return 'Very High';
        if (confidence >= 80) return 'High';
        if (confidence >= 70) return 'Above Average';
        if (confidence >= 60) return 'Average';
        if (confidence >= 40) return 'Below Average';
        return 'Low';
    }

    // Simulate signal performance tracking
    trackSignalPerformance(signalId, actualOutcome) {
        // In a real implementation, this would track how signals performed
        // For now, we'll just log the data
        console.log(`Signal ${signalId} outcome tracked:`, actualOutcome);
        
        // Calculate accuracy metrics
        const performance = {
            signalId,
            expectedOutcome: signalId,
            actualOutcome,
            accuracy: actualOutcome === signalId ? 1 : 0,
            timestamp: Date.now()
        };
        
        return performance;
    }

    // Get signal statistics
    getSignalStats() {
        const signals = this.getAllSignals();
        
        const stats = {
            totalSignals: signals.length,
            buySignals: signals.filter(s => s.signal === 'buy').length,
            sellSignals: signals.filter(s => s.signal === 'sell').length,
            holdSignals: signals.filter(s => s.signal === 'hold').length,
            averageConfidence: 0,
            highConfidenceSignals: 0, // >80%
            recentSignals: 0 // Last 24h
        };
        
        if (signals.length > 0) {
            stats.averageConfidence = signals.reduce((sum, s) => sum + s.confidence, 0) / signals.length;
            stats.highConfidenceSignals = signals.filter(s => s.confidence >= 80).length;
            
            const twentyFourHoursAgo = Date.now() - (24 * 60 * 60 * 1000);
            stats.recentSignals = signals.filter(s => s.timestamp > twentyFourHoursAgo).length;
        }
        
        return stats;
    }

    // Clear all signals
    clearSignals() {
        this.signals.clear();
        this.lastUpdate.clear();
        console.log('All trading signals cleared');
    }

    // Export signals data
    exportSignals() {
        return {
            signals: this.getAllSignals(),
            stats: this.getSignalStats(),
            marketSentiment: this.getMarketSentiment(),
            timestamp: Date.now()
        };
    }
}

// Create global trading signals instance
const tradingSignals = new TradingSignals();

// Export for use in other modules
window.TradingSignals = tradingSignals;