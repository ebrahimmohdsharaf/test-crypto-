// API Integration for CryptoTrade Pro
// Using CoinGecko API for cryptocurrency data

class CryptoAPI {
    constructor() {
        this.baseURL = 'https://api.coingecko.com/api/v3';
        this.cache = new Map();
        this.lastFetch = new Map();
        this.rateLimitDelay = 1000; // 1 second between requests
        this.rateLimitEnabled = true;
    }

    // Rate limiting helper
    async rateLimitedFetch(url, cacheKey, ttl = 30000) { // 30 second cache
        const now = Date.now();
        const lastFetch = this.lastFetch.get(cacheKey);
        const cached = this.cache.get(cacheKey);
        
        // Return cached data if still valid
        if (cached && (now - cached.timestamp) < ttl) {
            return cached.data;
        }
        
        // Rate limiting
        if (this.rateLimitEnabled && lastFetch) {
            const timeSinceLastFetch = now - lastFetch;
            if (timeSinceLastFetch < this.rateLimitDelay) {
                await new Promise(resolve => 
                    setTimeout(resolve, this.rateLimitDelay - timeSinceLastFetch)
                );
            }
        }
        
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }
            
            const data = await response.json();
            
            // Cache the response
            this.cache.set(cacheKey, {
                data,
                timestamp: now
            });
            
            this.lastFetch.set(cacheKey, now);
            return data;
            
        } catch (error) {
            console.error(`API fetch failed for ${cacheKey}:`, error);
            
            // Return stale cache if available
            if (cached) {
                return cached.data;
            }
            
            throw error;
        }
    }

    // Get global market data
    async getGlobalMarketData() {
        const cacheKey = 'global_data';
        const url = `${this.baseURL}/global`;
        
        try {
            const data = await this.rateLimitedFetch(url, cacheKey, 60000); // 1 minute cache
            
            return {
                totalMarketCap: data.data.total_market_cap.usd,
                totalMarketCapChange: data.data.market_cap_change_percentage_24h_usd,
                bitcoinDominance: data.data.market_cap_percentage.btc,
                activeCryptos: data.data.active_cryptocurrencies
            };
        } catch (error) {
            console.error('Failed to fetch global market data:', error);
            return null;
        }
    }

    // Get top cryptocurrencies
    async getTopCryptocurrencies(limit = 50) {
        const cacheKey = `top_coins_${limit}`;
        const url = `${this.baseURL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false&price_change_percentage=1h,24h,7d`;
        
        try {
            return await this.rateLimitedFetch(url, cacheKey, 30000); // 30 second cache
        } catch (error) {
            console.error('Failed to fetch top cryptocurrencies:', error);
            return [];
        }
    }

    // Get specific coin data
    async getCoinData(coinId) {
        const cacheKey = `coin_${coinId}`;
        const url = `${this.baseURL}/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false`;
        
        try {
            return await this.rateLimitedFetch(url, cacheKey, 60000); // 1 minute cache
        } catch (error) {
            console.error(`Failed to fetch data for ${coinId}:`, error);
            return null;
        }
    }

    // Get coin market chart data
    async getCoinMarketChart(coinId, days = 7) {
        const cacheKey = `chart_${coinId}_${days}`;
        const url = `${this.baseURL}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}&interval=daily`;
        
        try {
            return await this.rateLimitedFetch(url, cacheKey, 120000); // 2 minute cache
        } catch (error) {
            console.error(`Failed to fetch chart data for ${coinId}:`, error);
            return null;
        }
    }

    // Get historical OHLC data
    async getCoinOHLC(coinId, days = 7) {
        const cacheKey = `ohlc_${coinId}_${days}`;
        const url = `${this.baseURL}/coins/${coinId}/ohlc?vs_currency=usd&days=${days}`;
        
        try {
            return await this.rateLimitedFetch(url, cacheKey, 120000); // 2 minute cache
        } catch (error) {
            console.error(`Failed to fetch OHLC data for ${coinId}:`, error);
            return null;
        }
    }

    // Get trending coins
    async getTrendingCoins() {
        const cacheKey = 'trending';
        const url = `${this.baseURL}/search/trending`;
        
        try {
            return await this.rateLimitedFetch(url, cacheKey, 300000); // 5 minute cache
        } catch (error) {
            console.error('Failed to fetch trending coins:', error);
            return null;
        }
    }

    // Get global DeFi data
    async getDeFiData() {
        const cacheKey = 'defi';
        const url = `${this.baseURL}/global/decentralized_finance_defi`;
        
        try {
            const data = await this.rateLimitedFetch(url, cacheKey, 300000); // 5 minute cache
            return data.data;
        } catch (error) {
            console.error('Failed to fetch DeFi data:', error);
            return null;
        }
    }

    // Get exchange rates
    async getExchangeRates() {
        const cacheKey = 'exchange_rates';
        const url = `${this.baseURL}/exchange_rates`;
        
        try {
            const data = await this.rateLimitedFetch(url, cacheKey, 300000); // 5 minute cache
            return data.rates;
        } catch (error) {
            console.error('Failed to fetch exchange rates:', error);
            return null;
        }
    }

    // Get supported coins
    async getSupportedCoins() {
        const cacheKey = 'supported_coins';
        const url = `${this.baseURL}/coins/list?include_platform=false`;
        
        try {
            return await this.rateLimitedFetch(url, cacheKey, 3600000); // 1 hour cache
        } catch (error) {
            console.error('Failed to fetch supported coins:', error);
            return [];
        }
    }

    // Search coins
    async searchCoins(query) {
        const cacheKey = `search_${query}`;
        const url = `${this.baseURL}/search?query=${encodeURIComponent(query)}`;
        
        try {
            return await this.rateLimitedFetch(url, cacheKey, 60000); // 1 minute cache
        } catch (error) {
            console.error(`Failed to search for "${query}":`, error);
            return null;
        }
    }

    // Mock market sentiment data (since CoinGecko doesn't provide this directly)
    generateMockSentimentData() {
        return {
            fearGreedIndex: Math.floor(Math.random() * 100),
            socialMentions: Math.floor(Math.random() * 50000) + 10000,
            newsSentiment: Math.random() > 0.5 ? 'Positive' : 'Negative',
            googleTrends: Math.floor(Math.random() * 100),
            redditMentions: Math.floor(Math.random() * 1000) + 100,
            twitterMentions: Math.floor(Math.random() * 10000) + 1000
        };
    }

    // Get coin categories
    async getCoinCategories() {
        const cacheKey = 'coin_categories';
        const url = `${this.baseURL}/coins/categories`;
        
        try {
            return await this.rateLimitedFetch(url, cacheKey, 600000); // 10 minute cache
        } catch (error) {
            console.error('Failed to fetch coin categories:', error);
            return [];
        }
    }

    // Batch fetch multiple coins
    async batchFetchCoins(coinIds, batchSize = 10) {
        const results = [];
        
        for (let i = 0; i < coinIds.length; i += batchSize) {
            const batch = coinIds.slice(i, i + batchSize);
            const promises = batch.map(id => this.getCoinData(id));
            
            try {
                const batchResults = await Promise.all(promises);
                results.push(...batchResults.filter(result => result !== null));
            } catch (error) {
                console.error(`Batch fetch failed for batch starting at ${i}:`, error);
            }
            
            // Rate limiting between batches
            if (i + batchSize < coinIds.length) {
                await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay));
            }
        }
        
        return results;
    }

    // Cache management
    clearCache() {
        this.cache.clear();
        console.log('API cache cleared');
    }

    getCacheStats() {
        const now = Date.now();
        let validEntries = 0;
        let expiredEntries = 0;
        
        for (const [key, value] of this.cache.entries()) {
            if ((now - value.timestamp) < 300000) { // 5 minutes
                validEntries++;
            } else {
                expiredEntries++;
            }
        }
        
        return {
            totalEntries: this.cache.size,
            validEntries,
            expiredEntries,
            cacheSize: JSON.stringify(this.cache).length
        };
    }

    // Error handling and retry logic
    async fetchWithRetry(url, cacheKey, maxRetries = 3, delay = 1000) {
        let lastError;
        
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await this.rateLimitedFetch(url, cacheKey);
            } catch (error) {
                lastError = error;
                console.warn(`Fetch attempt ${attempt} failed for ${cacheKey}:`, error.message);
                
                if (attempt < maxRetries) {
                    await new Promise(resolve => setTimeout(resolve, delay * attempt));
                }
            }
        }
        
        throw lastError;
    }

    // Health check
    async healthCheck() {
        try {
            const start = Date.now();
            await this.getGlobalMarketData();
            const responseTime = Date.now() - start;
            
            return {
                status: 'healthy',
                responseTime,
                cacheSize: this.cache.size,
                lastFetch: this.lastFetch.size
            };
        } catch (error) {
            return {
                status: 'unhealthy',
                error: error.message,
                cacheSize: this.cache.size
            };
        }
    }
}

// Create global API instance
const cryptoAPI = new CryptoAPI();

// Export for use in other modules
window.CryptoAPI = cryptoAPI;