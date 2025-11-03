// Technical Analysis Module for CryptoTrade Pro
// Implements RSI, MACD, Moving Averages, Bollinger Bands, and other indicators

class TechnicalAnalysis {
    
    // Calculate Simple Moving Average
    calculateSMA(prices, period) {
        if (prices.length < period) return null;
        
        const sum = prices.slice(-period).reduce((acc, price) => acc + price, 0);
        return sum / period;
    }

    // Calculate Exponential Moving Average
    calculateEMA(prices, period) {
        if (prices.length < period) return null;
        
        const multiplier = 2 / (period + 1);
        let ema = prices.slice(0, period).reduce((acc, price) => acc + price, 0) / period;
        
        for (let i = period; i < prices.length; i++) {
            ema = (prices[i] * multiplier) + (ema * (1 - multiplier));
        }
        
        return ema;
    }

    // Calculate RSI (Relative Strength Index)
    calculateRSI(prices, period = 14) {
        if (prices.length < period + 1) return null;
        
        let gains = 0;
        let losses = 0;
        
        // Calculate initial average gain and loss
        for (let i = 1; i <= period; i++) {
            const change = prices[i] - prices[i - 1];
            if (change > 0) {
                gains += change;
            } else {
                losses += Math.abs(change);
            }
        }
        
        let avgGain = gains / period;
        let avgLoss = losses / period;
        
        // Calculate RSI for remaining periods
        for (let i = period + 1; i < prices.length; i++) {
            const change = prices[i] - prices[i - 1];
            const gain = change > 0 ? change : 0;
            const loss = change < 0 ? Math.abs(change) : 0;
            
            avgGain = (avgGain * (period - 1) + gain) / period;
            avgLoss = (avgLoss * (period - 1) + loss) / period;
        }
        
        if (avgLoss === 0) return 100;
        
        const rs = avgGain / avgLoss;
        const rsi = 100 - (100 / (1 + rs));
        
        return rsi;
    }

    // Calculate MACD (Moving Average Convergence Divergence)
    calculateMACD(prices, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
        if (prices.length < slowPeriod) return null;
        
        const fastEMA = this.calculateEMA(prices, fastPeriod);
        const slowEMA = this.calculateEMA(prices, slowPeriod);
        
        if (!fastEMA || !slowEMA) return null;
        
        const macdLine = fastEMA - slowEMA;
        
        // For a complete MACD calculation, we would need historical MACD values
        // This is a simplified version for demonstration
        const signalLine = macdLine * 0.9; // Simplified signal line
        const histogram = macdLine - signalLine;
        
        let signal = 'neutral';
        if (macdLine > signalLine && macdLine > 0) {
            signal = 'bullish';
        } else if (macdLine < signalLine && macdLine < 0) {
            signal = 'bearish';
        }
        
        return {
            macdLine,
            signalLine,
            histogram,
            signal
        };
    }

    // Calculate Bollinger Bands
    calculateBollingerBands(prices, period = 20, multiplier = 2) {
        if (prices.length < period) return null;
        
        const sma = this.calculateSMA(prices, period);
        if (!sma) return null;
        
        // Calculate standard deviation
        const squaredDifferences = prices.slice(-period).map(price => Math.pow(price - sma, 2));
        const variance = squaredDifferences.reduce((acc, sq) => acc + sq, 0) / period;
        const standardDeviation = Math.sqrt(variance);
        
        const upperBand = sma + (standardDeviation * multiplier);
        const lowerBand = sma - (standardDeviation * multiplier);
        
        const currentPrice = prices[prices.length - 1];
        let position = 'middle';
        
        if (currentPrice > upperBand) {
            position = 'upper';
        } else if (currentPrice < lowerBand) {
            position = 'lower';
        }
        
        return {
            upper: upperBand,
            middle: sma,
            lower: lowerBand,
            position,
            bandWidth: upperBand - lowerBand,
            percentB: ((currentPrice - lowerBand) / (upperBand - lowerBand)) * 100
        };
    }

    // Calculate Stochastic Oscillator
    calculateStochastic(highs, lows, closes, kPeriod = 14, dPeriod = 3) {
        if (closes.length < kPeriod) return null;
        
        const recentHighs = highs.slice(-kPeriod);
        const recentLows = lows.slice(-kPeriod);
        const currentClose = closes[closes.length - 1];
        
        const highestHigh = Math.max(...recentHighs);
        const lowestLow = Math.min(...recentLows);
        
        const kPercent = ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100;
        const dPercent = kPercent * 0.9; // Simplified %D calculation
        
        let signal = 'neutral';
        if (kPercent < 20 && dPercent < 20) {
            signal = 'oversold';
        } else if (kPercent > 80 && dPercent > 80) {
            signal = 'overbought';
        } else if (kPercent > dPercent) {
            signal = 'bullish';
        } else if (kPercent < dPercent) {
            signal = 'bearish';
        }
        
        return {
            kPercent,
            dPercent,
            signal
        };
    }

    // Calculate Williams %R
    calculateWilliamsR(highs, lows, closes, period = 14) {
        if (closes.length < period) return null;
        
        const recentHighs = highs.slice(-period);
        const recentLows = lows.slice(-period);
        const currentClose = closes[closes.length - 1];
        
        const highestHigh = Math.max(...recentHighs);
        const lowestLow = Math.min(...recentLows);
        
        const williamsR = ((highestHigh - currentClose) / (highestHigh - lowestLow)) * -100;
        
        let signal = 'neutral';
        if (williamsR <= -80) {
            signal = 'oversold';
        } else if (williamsR >= -20) {
            signal = 'overbought';
        }
        
        return {
            williamsR,
            signal
        };
    }

    // Calculate Volume indicators
    calculateVolumeIndicators(volumes, prices) {
        if (volumes.length < 20) return null;
        
        const avgVolume = volumes.slice(-20).reduce((acc, vol) => acc + vol, 0) / 20;
        const currentVolume = volumes[volumes.length - 1];
        const volumeRatio = currentVolume / avgVolume;
        
        // Volume weighted average price (VWAP) approximation
        let vwap = 0;
        let totalVolume = 0;
        
        for (let i = Math.max(0, volumes.length - 20); i < volumes.length; i++) {
            vwap += prices[i] * volumes[i];
            totalVolume += volumes[i];
        }
        
        vwap = vwap / totalVolume;
        
        const currentPrice = prices[prices.length - 1];
        
        return {
            avgVolume,
            currentVolume,
            volumeRatio,
            isHigh: volumeRatio > 1.5,
            vwap,
            priceAboveVwap: currentPrice > vwap
        };
    }

    // Calculate support and resistance levels
    calculateSupportResistance(prices, window = 20) {
        if (prices.length < window) return null;
        
        const recentPrices = prices.slice(-window);
        const sortedPrices = [...recentPrices].sort((a, b) => a - b);
        
        const support = sortedPrices[Math.floor(sortedPrices.length * 0.25)];
        const resistance = sortedPrices[Math.floor(sortedPrices.length * 0.75)];
        const currentPrice = prices[prices.length - 1];
        
        const supportDistance = ((currentPrice - support) / support) * 100;
        const resistanceDistance = ((resistance - currentPrice) / currentPrice) * 100;
        
        return {
            support,
            resistance,
            supportDistance,
            resistanceDistance,
            nearSupport: supportDistance < 2,
            nearResistance: resistanceDistance < 2
        };
    }

    // Calculate trend analysis
    calculateTrend(prices, periods = [7, 14, 21, 50]) {
        const currentPrice = prices[prices.length - 1];
        const trends = {};
        
        periods.forEach(period => {
            if (prices.length >= period) {
                const sma = this.calculateSMA(prices, period);
                const trend = currentPrice > sma ? 'bullish' : 'bearish';
                const strength = Math.abs(currentPrice - sma) / sma * 100;
                
                trends[`${period}d`] = {
                    sma,
                    trend,
                    strength,
                    distance: ((currentPrice - sma) / sma) * 100
                };
            }
        });
        
        // Overall trend analysis
        const bullishCount = Object.values(trends).filter(t => t.trend === 'bullish').length;
        const bearishCount = Object.values(trends).filter(t => t.trend === 'bearish').length;
        
        let overallTrend = 'neutral';
        if (bullishCount > bearishCount) {
            overallTrend = 'bullish';
        } else if (bearishCount > bullishCount) {
            overallTrend = 'bearish';
        }
        
        return {
            trends,
            overallTrend,
            bullishCount,
            bearishCount
        };
    }

    // Generate comprehensive analysis for a coin
    generateAnalysis(coinData) {
        const { prices, volumes, highs, lows } = coinData;
        
        if (!prices || prices.length < 50) {
            return {
                error: 'Insufficient data for analysis',
                hasEnoughData: false
            };
        }
        
        const rsi = this.calculateRSI(prices);
        const macd = this.calculateMACD(prices);
        const bollinger = this.calculateBollingerBands(prices);
        const stochastic = this.calculateStochastic(highs || prices, lows || prices, prices);
        const williamsR = this.calculateWilliamsR(highs || prices, lows || prices, prices);
        const volumeIndicators = this.calculateVolumeIndicators(volumes || [], prices);
        const supportResistance = this.calculateSupportResistance(prices);
        const trend = this.calculateTrend(prices);
        
        // Generate trading signals
        const signals = this.generateSignals({
            rsi,
            macd,
            bollinger,
            stochastic,
            williamsR,
            volumeIndicators,
            supportResistance,
            trend
        });
        
        return {
            hasEnoughData: true,
            indicators: {
                rsi,
                macd,
                bollinger,
                stochastic,
                williamsR,
                volumeIndicators,
                supportResistance,
                trend
            },
            signals,
            timestamp: Date.now()
        };
    }

    // Generate trading signals based on multiple indicators
    generateSignals(analysis) {
        const { rsi, macd, bollinger, stochastic, williamsR, volumeIndicators, supportResistance, trend } = analysis;
        
        let buySignals = 0;
        let sellSignals = 0;
        let totalSignals = 0;
        
        // RSI signals
        if (rsi) {
            totalSignals++;
            if (rsi < 30) buySignals++;
            else if (rsi > 70) sellSignals++;
        }
        
        // MACD signals
        if (macd) {
            totalSignals++;
            if (macd.signal === 'bullish') buySignals++;
            else if (macd.signal === 'bearish') sellSignals++;
        }
        
        // Bollinger Bands signals
        if (bollinger) {
            totalSignals++;
            if (bollinger.position === 'lower') buySignals++;
            else if (bollinger.position === 'upper') sellSignals++;
        }
        
        // Stochastic signals
        if (stochastic) {
            totalSignals++;
            if (stochastic.signal === 'oversold') buySignals++;
            else if (stochastic.signal === 'overbought') sellSignals++;
        }
        
        // Williams %R signals
        if (williamsR) {
            totalSignals++;
            if (williamsR.signal === 'oversold') buySignals++;
            else if (williamsR.signal === 'overbought') sellSignals++;
        }
        
        // Volume confirmation
        if (volumeIndicators) {
            totalSignals++;
            if (volumeIndicators.isHigh && volumeIndicators.priceAboveVwap) {
                buySignals++;
            } else if (volumeIndicators.isHigh && !volumeIndicators.priceAboveVwap) {
                sellSignals++;
            }
        }
        
        // Support/Resistance signals
        if (supportResistance) {
            totalSignals++;
            if (supportResistance.nearSupport) {
                buySignals++;
            } else if (supportResistance.nearResistance) {
                sellSignals++;
            }
        }
        
        // Trend signals
        if (trend) {
            totalSignals++;
            if (trend.overallTrend === 'bullish') buySignals++;
            else if (trend.overallTrend === 'bearish') sellSignals++;
        }
        
        // Determine overall signal
        let signal = 'hold';
        let confidence = 50;
        
        if (buySignals > sellSignals && buySignals / totalSignals > 0.6) {
            signal = 'buy';
            confidence = (buySignals / totalSignals) * 100;
        } else if (sellSignals > buySignals && sellSignals / totalSignals > 0.6) {
            signal = 'sell';
            confidence = (sellSignals / totalSignals) * 100;
        }
        
        return {
            signal,
            confidence: Math.round(confidence),
            buySignals,
            sellSignals,
            totalSignals,
            strength: confidence > 80 ? 'strong' : confidence > 60 ? 'moderate' : 'weak'
        };
    }
}

// Create global technical analysis instance
const technicalAnalysis = new TechnicalAnalysis();

// Export for use in other modules
window.TechnicalAnalysis = technicalAnalysis;