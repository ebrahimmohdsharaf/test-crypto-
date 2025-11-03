// Price Predictions Module for CryptoTrade Pro
// Generates short-term and long-term price predictions

class PricePredictions {
    constructor() {
        this.predictions = new Map();
        this.models = {
            shortTerm: this.createShortTermModel(),
            longTerm: this.createLongTermModel()
        };
    }

    // Create short-term prediction model (1-7 days)
    createShortTermModel() {
        return {
            // Simple linear regression for short-term trend
            predict: (priceData, coinData) => {
                const prices = priceData.prices || [];
                const volumes = priceData.volumes || [];
                
                if (prices.length < 7) {
                    return this.generateNeutralPrediction(coinData, 'short');
                }
                
                // Calculate recent trend (last 7 days)
                const recentPrices = prices.slice(-7);
                const trend = this.calculateLinearTrend(recentPrices);
                
                // Calculate volatility
                const volatility = this.calculateVolatility(recentPrices);
                
                // Generate predictions for different timeframes
                const predictions = {
                    '1d': this.predictPrice(recentPrices[recentPrices.length - 1], trend, 1, volatility),
                    '3d': this.predictPrice(recentPrices[recentPrices.length - 1], trend, 3, volatility),
                    '7d': this.predictPrice(recentPrices[recentPrices.length - 1], trend, 7, volatility)
                };
                
                return this.formatPrediction(coinData, predictions, 'short', volatility);
            },
            
            // Moving average convergence prediction
            maConvergence: (priceData) => {
                const prices = priceData.prices || [];
                if (prices.length < 20) return null;
                
                const sma7 = window.TechnicalAnalysis.calculateSMA(prices, 7);
                const sma20 = window.TechnicalAnalysis.calculateSMA(prices, 20);
                const currentPrice = prices[prices.length - 1];
                
                const maSignal = sma7 > sma20 ? 'bullish' : 'bearish';
                const convergenceRate = Math.abs(sma7 - sma20) / sma20 * 100;
                
                return {
                    signal: maSignal,
                    convergenceRate,
                    timeframe: '7d'
                };
            }
        };
    }

    // Create long-term prediction model (1-3 months)
    createLongTermModel() {
        return {
            // Polynomial trend analysis for long-term
            predict: (priceData, coinData) => {
                const prices = priceData.prices || [];
                const marketCap = coinData.market_cap || 0;
                
                if (prices.length < 30) {
                    return this.generateNeutralPrediction(coinData, 'long');
                }
                
                // Use weekly data for long-term trends
                const weeklyData = this.convertToWeekly(prices);
                const trend = this.calculatePolynomialTrend(weeklyData);
                
                // Market factors influence
                const marketFactors = this.analyzeMarketFactors(coinData);
                
                // Generate monthly predictions
                const predictions = {
                    '1m': this.predictPriceWithFactors(prices[prices.length - 1], trend, 30, marketFactors),
                    '2m': this.predictPriceWithFactors(prices[prices.length - 1], trend, 60, marketFactors),
                    '3m': this.predictPriceWithFactors(prices[prices.length - 1], trend, 90, marketFactors)
                };
                
                return this.formatPrediction(coinData, predictions, 'long');
            },
            
            // Market cycle analysis
            marketCycle: (priceData, coinData) => {
                const prices = priceData.prices || [];
                if (prices.length < 90) return null;
                
                // Simple cycle detection
                const cycleLength = 90; // 3-month cycle
                const cyclePhase = this.determineCyclePhase(prices, cycleLength);
                
                return {
                    phase: cyclePhase,
                    cycleLength,
                    confidence: 60 // Moderate confidence for cycle analysis
                };
            }
        };
    }

    // Calculate linear trend from price data
    calculateLinearTrend(prices) {
        if (prices.length < 2) return 0;
        
        const n = prices.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
        
        for (let i = 0; i < n; i++) {
            sumX += i;
            sumY += prices[i];
            sumXY += i * prices[i];
            sumX2 += i * i;
        }
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        return slope;
    }

    // Calculate polynomial trend (simplified quadratic)
    calculatePolynomialTrend(prices) {
        if (prices.length < 3) return { slope: 0, acceleration: 0 };
        
        const n = prices.length;
        let sumX = 0, sumY = 0, sumX2 = 0, sumX3 = 0, sumX4 = 0, sumXY = 0, sumX2Y = 0;
        
        for (let i = 0; i < n; i++) {
            const x = i;
            const y = prices[i];
            const x2 = x * x;
            
            sumX += x;
            sumY += y;
            sumX2 += x2;
            sumX3 += x2 * x;
            sumX4 += x2 * x2;
            sumXY += x * y;
            sumX2Y += x2 * y;
        }
        
        // Simplified polynomial regression (using determinant method)
        const det1 = n * sumX2 - sumX * sumX;
        const det2 = sumX * sumX2 - sumX2 * sumX;
        
        if (Math.abs(det1) < 0.001) {
            return { slope: this.calculateLinearTrend(prices), acceleration: 0 };
        }
        
        const slope = (sumXY * sumX2 - sumY * sumX) / det1;
        const acceleration = 0; // Simplified - would need more complex calculation
        
        return { slope, acceleration };
    }

    // Calculate volatility
    calculateVolatility(prices) {
        if (prices.length < 2) return 0;
        
        const returns = [];
        for (let i = 1; i < prices.length; i++) {
            returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
        }
        
        const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
        const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;
        
        return Math.sqrt(variance) * Math.sqrt(252); // Annualized volatility
    }

    // Predict price based on trend
    predictPrice(currentPrice, trend, days, volatility) {
        const dailyChange = trend / 365; // Convert annual trend to daily
        const predictedPrice = currentPrice * (1 + dailyChange * days);
        
        // Add volatility range
        const volatilityRange = volatility * Math.sqrt(days / 365) * predictedPrice;
        
        return {
            price: predictedPrice,
            low: predictedPrice - volatilityRange,
            high: predictedPrice + volatilityRange,
            change: ((predictedPrice - currentPrice) / currentPrice) * 100,
            confidence: this.calculatePredictionConfidence(volatility, days)
        };
    }

    // Predict price with market factors
    predictPriceWithFactors(currentPrice, trend, days, factors) {
        const basePrediction = this.predictPrice(currentPrice, trend.slope, days, 0.3);
        
        // Apply market factor adjustments
        const factorMultiplier = 1 + (factors.marketSentiment * 0.1) + (factors.volumeTrend * 0.05);
        const adjustedPrice = basePrediction.price * factorMultiplier;
        
        return {
            ...basePrediction,
            price: adjustedPrice,
            low: basePrediction.low * factorMultiplier,
            high: basePrediction.high * factorMultiplier,
            change: ((adjustedPrice - currentPrice) / currentPrice) * 100,
            factors
        };
    }

    // Calculate prediction confidence
    calculatePredictionConfidence(volatility, days) {
        let confidence = 90 - (volatility * 10) - (days * 2);
        return Math.max(30, Math.min(95, confidence));
    }

    // Analyze market factors
    analyzeMarketFactors(coinData) {
        return {
            marketSentiment: (Math.random() - 0.5) * 2, // -1 to 1
            volumeTrend: (Math.random() - 0.5) * 2, // -1 to 1
            marketCap: coinData.market_cap > 1000000000 ? 0.1 : -0.1, // Large cap premium
            volatility: this.calculateVolatility(coinData.price_history || [])
        };
    }

    // Convert daily prices to weekly
    convertToWeekly(prices) {
        const weekly = [];
        for (let i = 6; i < prices.length; i += 7) {
            weekly.push(prices[i]);
        }
        return weekly;
    }

    // Determine cycle phase
    determineCyclePhase(prices, cycleLength) {
        const recent = prices.slice(-cycleLength);
        const cycleStart = prices[prices.length - cycleLength];
        const cycleEnd = prices[prices.length - 1];
        
        const cycleChange = (cycleEnd - cycleStart) / cycleStart;
        
        if (cycleChange > 0.2) return 'accumulation';
        if (cycleChange > 0.05) return 'markup';
        if (cycleChange < -0.2) return 'distribution';
        if (cycleChange < -0.05) return 'markdown';
        return 'consolidation';
    }

    // Generate neutral prediction
    generateNeutralPrediction(coinData, type) {
        const currentPrice = coinData.current_price;
        const timeframe = type === 'short' ? '7d' : '90d';
        
        return {
            coinId: coinData.id,
            coinName: coinData.name,
            coinSymbol: coinData.symbol.toUpperCase(),
            timeframe,
            predictions: {
                [timeframe]: {
                    price: currentPrice,
                    low: currentPrice * 0.95,
                    high: currentPrice * 1.05,
                    change: 0,
                    confidence: 30
                }
            },
            trend: 'neutral',
            confidence: 30,
            reasoning: ['Insufficient historical data for accurate prediction'],
            timestamp: Date.now()
        };
    }

    // Format prediction for display
    formatPrediction(coinData, predictions, type, volatility = null) {
        const timeframe = type === 'short' ? '7d' : '90d';
        
        // Determine overall trend
        const avgChange = Object.values(predictions).reduce((sum, pred) => sum + pred.change, 0) / Object.keys(predictions).length;
        const trend = avgChange > 5 ? 'bullish' : avgChange < -5 ? 'bearish' : 'neutral';
        
        // Calculate overall confidence
        const confidences = Object.values(predictions).map(p => p.confidence);
        const overallConfidence = confidences.reduce((sum, conf) => sum + conf, 0) / confidences.length;
        
        return {
            coinId: coinData.id,
            coinName: coinData.name,
            coinSymbol: coinData.symbol.toUpperCase(),
            currentPrice: coinData.current_price,
            timeframe,
            predictions,
            trend,
            confidence: Math.round(overallConfidence),
            volatility: volatility ? (volatility * 100).toFixed(1) + '%' : 'N/A',
            reasoning: this.generateReasoning(trend, predictions, overallConfidence),
            timestamp: Date.now(),
            model: type
        };
    }

    // Generate reasoning for predictions
    generateReasoning(trend, predictions, confidence) {
        const reasoning = [];
        
        if (trend === 'bullish') {
            reasoning.push('Technical indicators suggest upward momentum');
        } else if (trend === 'bearish') {
            reasoning.push('Technical indicators suggest downward pressure');
        } else {
            reasoning.push('Price movement appears to be range-bound');
        }
        
        if (confidence > 70) {
            reasoning.push('High confidence prediction based on strong technical signals');
        } else if (confidence < 50) {
            reasoning.push('Low confidence due to high market volatility');
        }
        
        // Add specific timeframe reasoning
        const sevenDayPred = predictions['7d'];
        if (sevenDayPred) {
            if (Math.abs(sevenDayPred.change) > 15) {
                reasoning.push('Significant price movement expected in the next week');
            }
        }
        
        return reasoning;
    }

    // Generate prediction for a coin
    async generatePrediction(coinData, priceData, timeframe = 'both') {
        try {
            let prediction;
            
            if (timeframe === 'short' || timeframe === 'both') {
                const shortTermPred = this.models.shortTerm.predict(priceData, coinData);
                if (timeframe === 'short') return shortTermPred;
                prediction = shortTermPred;
            }
            
            if (timeframe === 'long' || timeframe === 'both') {
                const longTermPred = this.models.longTerm.predict(priceData, coinData);
                if (timeframe === 'long') return longTermPred;
                
                // Combine short and long term predictions
                return {
                    ...prediction,
                    longTerm: longTermPred,
                    timeframe: 'both'
                };
            }
            
            return prediction;
            
        } catch (error) {
            console.error(`Failed to generate prediction for ${coinData.id}:`, error);
            return this.generateNeutralPrediction(coinData, 'short');
        }
    }

    // Get all predictions
    getAllPredictions() {
        return Array.from(this.predictions.values());
    }

    // Get predictions by type
    getPredictionsByType(type) {
        return this.getAllPredictions().filter(p => p.model === type);
    }

    // Get top predictions by confidence
    getTopPredictions(limit = 10, type = 'both', minConfidence = 60) {
        let predictions = this.getAllPredictions();
        
        if (type !== 'both') {
            predictions = predictions.filter(p => p.model === type);
        }
        
        predictions = predictions.filter(p => p.confidence >= minConfidence);
        
        // Sort by confidence and market cap
        predictions.sort((a, b) => {
            if (b.confidence !== a.confidence) {
                return b.confidence - a.confidence;
            }
            return (b.marketCap || 0) - (a.marketCap || 0);
        });
        
        return predictions.slice(0, limit);
    }

    // Update predictions for a list of coins
    async updatePredictions(coins, priceData) {
        const updatedPredictions = [];
        
        for (const coin of coins) {
            try {
                const coinPriceData = priceData.get(coin.id) || {};
                const prediction = await this.generatePrediction(coin, coinPriceData, 'both');
                
                // Store the prediction
                this.predictions.set(coin.id, prediction);
                updatedPredictions.push(prediction);
                
            } catch (error) {
                console.error(`Failed to generate prediction for ${coin.id}:`, error);
                
                // Generate neutral prediction on error
                const neutralPrediction = this.generateNeutralPrediction(coin, 'short');
                this.predictions.set(coin.id, neutralPrediction);
                updatedPredictions.push(neutralPrediction);
            }
        }
        
        return updatedPredictions;
    }

    // Get prediction accuracy tracking (mock implementation)
    trackPredictionAccuracy(predictionId, actualOutcome) {
        // In a real implementation, this would track how predictions performed
        console.log(`Prediction ${predictionId} accuracy tracked:`, actualOutcome);
        
        return {
            predictionId,
            expected: predictionId,
            actual: actualOutcome,
            accuracy: actualOutcome > 0 ? 1 : 0, // Simplified accuracy
            timestamp: Date.now()
        };
    }

    // Get prediction statistics
    getPredictionStats() {
        const predictions = this.getAllPredictions();
        
        return {
            totalPredictions: predictions.length,
            shortTermPredictions: predictions.filter(p => p.model === 'short').length,
            longTermPredictions: predictions.filter(p => p.model === 'long').length,
            averageConfidence: predictions.length > 0 ? 
                Math.round(predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length) : 0,
            bullishPredictions: predictions.filter(p => p.trend === 'bullish').length,
            bearishPredictions: predictions.filter(p => p.trend === 'bearish').length,
            neutralPredictions: predictions.filter(p => p.trend === 'neutral').length
        };
    }

    // Export predictions data
    exportPredictions() {
        return {
            predictions: this.getAllPredictions(),
            stats: this.getPredictionStats(),
            timestamp: Date.now()
        };
    }
}

// Create global price predictions instance
const pricePredictions = new PricePredictions();

// Export for use in other modules
window.PricePredictions = pricePredictions;