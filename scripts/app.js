// Main Application for CryptoTrade Pro
// Orchestrates all modules and handles UI interactions

class CryptoTradeApp {
    constructor() {
        this.isInitialized = false;
        this.updateInterval = null;
        this.currentTheme = 'dark';
        this.selectedCoins = new Set();
        this.updateFrequency = 30000; // 30 seconds
        
        // Data storage
        this.marketData = new Map();
        this.analysisData = new Map();
        this.priceData = new Map();
        
        // UI elements
        this.elements = {};
        
        // Initialize
        this.init();
    }

    // Initialize the application
    async init() {
        try {
            console.log('Initializing CryptoTrade Pro...');
            
            // Get UI elements
            this.getUIElements();
            
            // Initialize Lucide icons
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Load initial data
            await this.loadInitialData();
            
            // Start update intervals
            this.startDataUpdates();
            
            // Set theme
            this.loadTheme();
            
            this.isInitialized = true;
            console.log('CryptoTrade Pro initialized successfully');
            
            // Hide loading spinner
            this.hideLoadingSpinner();
            
        } catch (error) {
            console.error('Failed to initialize CryptoTrade Pro:', error);
            this.showError('Failed to initialize application. Please refresh the page.');
        }
    }

    // Get UI elements
    getUIElements() {
        this.elements = {
            // Navigation
            themeToggle: document.getElementById('themeToggle'),
            themeIcon: document.querySelector('#themeToggle i'),
            
            // Market overview
            totalMarketCap: document.getElementById('totalMarketCap'),
            totalMarketChange: document.getElementById('totalMarketChange'),
            btcDominance: document.getElementById('btcDominance'),
            btcDominanceChange: document.getElementById('btcDominanceChange'),
            activeCoins: document.getElementById('activeCoins'),
            
            // Controls
            timeframeSelect: document.getElementById('timeframeSelect'),
            refreshBtn: document.getElementById('refreshBtn'),
            coinSelect: document.getElementById('coinSelect'),
            signalFilter: document.getElementById('signalFilter'),
            
            // Containers
            priceTableBody: document.getElementById('priceTableBody'),
            signalsContainer: document.getElementById('signalsContainer'),
            chart: document.getElementById('priceChart'),
            shortPredictions: document.getElementById('shortPredictions'),
            longPredictions: document.getElementById('longPredictions'),
            fearGreedScore: document.getElementById('fearGreedScore'),
            fearGreedFill: document.getElementById('fearGreedFill'),
            fearGreedLabel: document.getElementById('fearGreedLabel'),
            socialVolume: document.getElementById('socialVolume'),
            newsSentiment: document.getElementById('newsSentiment'),
            gainersList: document.getElementById('gainersList'),
            losersList: document.getElementById('losersList'),
            
            // Tabs and sections
            shortTerm: document.getElementById('shortTerm'),
            longTerm: document.getElementById('longTerm'),
            gainers: document.getElementById('gainers'),
            losers: document.getElementById('losers'),
            
            // Loading and error states
            loadingSpinner: document.getElementById('loadingSpinner'),
            
            // Chart controls
            indicatorButtons: document.querySelectorAll('.indicator-btn'),
            predictionTabs: document.querySelectorAll('.tab-btn'),
            moverTabs: document.querySelectorAll('.tab-btn[data-mover]'),
            chartLegend: document.getElementById('chartLegend')
        };
    }

    // Set up event listeners
    setupEventListeners() {
        // Theme toggle
        if (this.elements.themeToggle) {
            this.elements.themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }

        // Refresh button
        if (this.elements.refreshBtn) {
            this.elements.refreshBtn.addEventListener('click', () => {
                this.refreshAllData();
            });
        }

        // Timeframe selection
        if (this.elements.timeframeSelect) {
            this.elements.timeframeSelect.addEventListener('change', () => {
                this.updateChartTimeframe();
            });
        }

        // Coin selection
        if (this.elements.coinSelect) {
            this.elements.coinSelect.addEventListener('change', () => {
                this.updateChartCoin();
            });
        }

        // Signal filter
        if (this.elements.signalFilter) {
            this.elements.signalFilter.addEventListener('change', () => {
                this.updateSignalsDisplay();
            });
        }

        // Indicator buttons
        this.elements.indicatorButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.toggleIndicator(btn);
            });
        });

        // Prediction tabs
        this.elements.predictionTabs.forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchPredictionTab(btn);
            });
        });

        // Mover tabs
        this.elements.moverTabs.forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchMoverTab(btn);
            });
        });

        // Window events
        window.addEventListener('resize', window.CryptoUtils.debounce(() => {
            window.ChartManager.resizeCharts();
        }, 250));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'r':
                        e.preventDefault();
                        this.refreshAllData();
                        break;
                    case 'd':
                        e.preventDefault();
                        this.toggleTheme();
                        break;
                }
            }
        });

        console.log('Event listeners set up');
    }

    // Load initial data
    async loadInitialData() {
        try {
            console.log('Loading initial data...');
            
            // Show loading state
            this.showLoadingState();
            
            // Load global market data
            await this.loadGlobalMarketData();
            
            // Load top cryptocurrencies
            const topCoins = await window.CryptoAPI.getTopCryptocurrencies(50);
            if (topCoins && topCoins.length > 0) {
                this.marketData = new Map(topCoins.map(coin => [coin.id, coin]));
                this.renderPriceTable(topCoins);
            }
            
            // Generate initial signals and predictions
            await this.generateSignalsAndPredictions();
            
            // Create initial chart
            this.createInitialChart();
            
            console.log('Initial data loaded');
            
        } catch (error) {
            console.error('Failed to load initial data:', error);
            throw error;
        }
    }

    // Load global market data
    async loadGlobalMarketData() {
        try {
            const globalData = await window.CryptoAPI.getGlobalMarketData();
            if (globalData) {
                // Update UI
                if (this.elements.totalMarketCap) {
                    this.elements.totalMarketCap.textContent = 
                        window.CryptoUtils.formatPrice(globalData.totalMarketCap);
                }
                if (this.elements.totalMarketChange) {
                    const change = globalData.totalMarketCapChange || 0;
                    this.elements.totalMarketChange.textContent = 
                        window.CryptoUtils.formatPercentage(change);
                    this.elements.totalMarketChange.className = 
                        `change ${window.CryptoUtils.getChangeColorClass(change)}`;
                }
                if (this.elements.btcDominance) {
                    this.elements.btcDominance.textContent = 
                        (globalData.bitcoinDominance || 0).toFixed(1) + '%';
                }
                if (this.elements.activeCoins) {
                    this.elements.activeCoins.textContent = 
                        window.CryptoUtils.formatNumber(globalData.activeCryptos);
                }
                
                console.log('Global market data updated');
            }
        } catch (error) {
            console.error('Failed to load global market data:', error);
        }
    }

    // Render price table
    renderPriceTable(coins) {
        if (!this.elements.priceTableBody || !coins.length) return;

        const html = coins.map((coin, index) => {
            const priceChange = coin.price_change_percentage_24h || 0;
            const changeClass = window.CryptoUtils.getChangeColorClass(priceChange);
            const lastUpdate = new Date(coin.last_updated).getTime();
            const timeAgo = window.CryptoUtils.getTimeAgo(lastUpdate);

            return `
                <tr onclick="cryptoApp.selectCoin('${coin.id}')" data-coin-id="${coin.id}">
                    <td>${index + 1}</td>
                    <td>
                        <div class="coin-info">
                            ${window.CryptoUtils.createCoinIcon(coin.id)}
                            <div>
                                <div class="coin-name">${coin.name}</div>
                                <div class="coin-symbol">${coin.symbol.toUpperCase()}</div>
                            </div>
                        </div>
                    </td>
                    <td class="price-value">${window.CryptoUtils.formatPrice(coin.current_price)}</td>
                    <td class="price-change ${changeClass}">
                        ${window.CryptoUtils.formatPercentage(priceChange)}
                    </td>
                    <td class="market-cap">
                        ${window.CryptoUtils.formatPrice(coin.market_cap)}
                    </td>
                    <td class="volume">
                        ${window.CryptoUtils.formatNumber(coin.total_volume)}
                    </td>
                    <td class="last-update">${timeAgo}</td>
                    <td>
                        <div class="chart-spark" id="spark-${coin.id}"></div>
                    </td>
                </tr>
            `;
        }).join('');

        this.elements.priceTableBody.innerHTML = html;

        // Create sparklines for each row
        this.createSparklines(coins);

        console.log('Price table rendered');
    }

    // Create sparklines for price table
    createSparklines(coins) {
        coins.forEach(coin => {
            const sparklineElement = document.getElementById(`spark-${coin.id}`);
            if (sparklineElement) {
                // Generate sample sparkline data (in real app, use actual historical data)
                const sparklineData = this.generateSparklineData(coin.current_price);
                window.ChartManager.createSparkline(sparklineElement, sparklineData);
            }
        });
    }

    // Generate sample sparkline data
    generateSparklineData(currentPrice) {
        const data = [];
        const numPoints = 7;
        
        for (let i = 0; i < numPoints; i++) {
            const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
            data.push(currentPrice * (1 + variation));
        }
        
        return data;
    }

    // Generate signals and predictions
    async generateSignalsAndPredictions() {
        try {
            const coins = Array.from(this.marketData.values());
            
            // Generate trading signals
            const signals = await window.TradingSignals.updateSignals(coins, this.analysisData);
            this.renderSignals(signals);
            
            // Generate price predictions
            const predictions = await window.PricePredictions.updatePredictions(coins, this.priceData);
            this.renderPredictions(predictions);
            
            // Update market sentiment
            this.updateMarketSentiment();
            
            console.log('Signals and predictions generated');
            
        } catch (error) {
            console.error('Failed to generate signals and predictions:', error);
        }
    }

    // Render trading signals
    renderSignals(signals) {
        if (!this.elements.signalsContainer) return;

        const filteredSignals = this.filterSignals(signals);
        const topSignals = window.TradingSignals.getTopSignals(10, 'all');

        const html = topSignals.map(signal => {
            const signalSummary = window.TradingSignals.generateSignalSummary(signal);
            const strength = window.CryptoUtils.createSignalStrength(signal.confidence);

            return `
                <div class="signal-card" onclick="cryptoApp.showSignalDetails('${signal.coinId}')">
                    <div class="signal-header">
                        <div class="signal-signal">
                            <div class="signal-dot ${signal.signal}"></div>
                            ${signal.signal.toUpperCase()}
                        </div>
                        <div class="signal-confidence">
                            ${signal.confidence}% ${strength.strength}
                        </div>
                    </div>
                    <div class="signal-coin">${signal.coinName} (${signal.coinSymbol})</div>
                    <div class="signal-price">
                        ${window.CryptoUtils.formatPrice(signal.currentPrice)}
                        <span class="${window.CryptoUtils.getChangeColorClass(signal.priceChange24h)}">
                            ${window.CryptoUtils.formatPercentage(signal.priceChange24h)}
                        </span>
                    </div>
                    <div class="signal-reasoning" style="font-size: 12px; color: var(--text-secondary); margin-top: 8px;">
                        ${signal.reasoningText}
                    </div>
                </div>
            `;
        }).join('');

        this.elements.signalsContainer.innerHTML = html;
        console.log('Signals rendered');
    }

    // Filter signals based on current filter
    filterSignals(signals) {
        const filterValue = this.elements.signalFilter ? 
            this.elements.signalFilter.value : 'all';
        
        if (filterValue === 'all') return signals;
        return signals.filter(signal => signal.signal === filterValue);
    }

    // Render price predictions
    renderPredictions(predictions) {
        if (!this.elements.shortPredictions || !this.elements.longPredictions) return;

        // Short-term predictions
        const shortPredictions = predictions.filter(p => p.model === 'short');
        const shortHtml = this.renderPredictionsList(shortPredictions, 'short');
        this.elements.shortPredictions.innerHTML = shortHtml;

        // Long-term predictions
        const longPredictions = predictions.filter(p => p.model === 'long');
        const longHtml = this.renderPredictionsList(longPredictions, 'long');
        this.elements.longPredictions.innerHTML = longHtml;

        console.log('Predictions rendered');
    }

    // Render predictions list
    renderPredictionsList(predictions, type) {
        if (!predictions.length) {
            return '<div style="text-align: center; color: var(--text-secondary); padding: 20px;">No predictions available</div>';
        }

        return predictions.slice(0, 6).map(prediction => {
            const timeframe = type === 'short' ? '7d' : '90d';
            const predictionData = prediction.predictions[timeframe];
            if (!predictionData) return '';

            const trendClass = prediction.trend === 'bullish' ? 'bullish' : 
                             prediction.trend === 'bearish' ? 'bearish' : 'neutral';

            return `
                <div class="prediction-card" onclick="cryptoApp.showPredictionDetails('${prediction.coinId}')">
                    <div class="prediction-coin">
                        ${window.CryptoUtils.createCoinIcon(prediction.coinId, '24px')}
                        <div class="prediction-coin-info">
                            <h4>${prediction.coinName}</h4>
                            <p>${prediction.coinSymbol}</p>
                        </div>
                    </div>
                    <div class="prediction-details">
                        <div class="prediction-detail">
                            <div class="label">Target</div>
                            <div class="value">${window.CryptoUtils.formatPrice(predictionData.price)}</div>
                        </div>
                        <div class="prediction-detail">
                            <div class="label">Change</div>
                            <div class="value ${predictionData.change >= 0 ? 'positive' : 'negative'}">
                                ${window.CryptoUtils.formatPercentage(predictionData.change)}
                            </div>
                        </div>
                    </div>
                    <div class="prediction-trend ${trendClass}">
                        ${prediction.trend.toUpperCase()} (${prediction.confidence}%)
                    </div>
                </div>
            `;
        }).join('');
    }

    // Update market sentiment
    updateMarketSentiment() {
        try {
            const sentiment = window.TradingSignals.getMarketSentiment();
            const mockSentiment = window.CryptoAPI.generateMockSentimentData();

            // Update Fear & Greed Index
            if (this.elements.fearGreedScore) {
                this.elements.fearGreedScore.textContent = mockSentiment.fearGreedIndex;
            }
            if (this.elements.fearGreedFill) {
                this.elements.fearGreedFill.style.width = mockSentiment.fearGreedIndex + '%';
            }
            if (this.elements.fearGreedLabel) {
                const label = this.getFearGreedLabel(mockSentiment.fearGreedIndex);
                this.elements.fearGreedLabel.textContent = label;
            }

            // Update Social Volume
            if (this.elements.socialVolume) {
                this.elements.socialVolume.textContent = 
                    window.CryptoUtils.formatNumber(mockSentiment.socialMentions);
            }

            // Update News Sentiment
            if (this.elements.newsSentiment) {
                const sentimentClass = mockSentiment.newsSentiment === 'Positive' ? 'positive' : 'negative';
                this.elements.newsSentiment.innerHTML = `
                    <span class="${sentimentClass}">${mockSentiment.newsSentiment}</span>
                `;
            }

            console.log('Market sentiment updated');
        } catch (error) {
            console.error('Failed to update market sentiment:', error);
        }
    }

    // Get Fear & Greed label
    getFearGreedLabel(score) {
        if (score <= 25) return 'Extreme Fear';
        if (score <= 45) return 'Fear';
        if (score <= 55) return 'Neutral';
        if (score <= 75) return 'Greed';
        return 'Extreme Greed';
    }

    // Create initial chart
    createInitialChart() {
        try {
            const defaultCoin = 'bitcoin';
            this.selectedCoins.add(defaultCoin);
            
            if (this.elements.coinSelect) {
                this.elements.coinSelect.value = defaultCoin;
            }

            this.loadChartData(defaultCoin);
            console.log('Initial chart created');
        } catch (error) {
            console.error('Failed to create initial chart:', error);
        }
    }

    // Load chart data for selected coin
    async loadChartData(coinId) {
        try {
            // Generate mock data for demonstration
            const mockData = this.generateMockChartData();
            
            // Create chart with active indicators
            const activeIndicators = this.getActiveIndicators();
            window.ChartManager.createPriceChart('priceChart', mockData, activeIndicators);
            
            // Update chart legend
            this.updateChartLegend(mockData, activeIndicators);
            
        } catch (error) {
            console.error(`Failed to load chart data for ${coinId}:`, error);
        }
    }

    // Generate mock chart data
    generateMockChartData() {
        const labels = [];
        const prices = [];
        const volumes = [];
        
        let currentPrice = 50000;
        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - (30 - i));
            labels.push(date.toLocaleDateString());
            
            const change = (Math.random() - 0.5) * 0.1;
            currentPrice *= (1 + change);
            prices.push(currentPrice);
            
            const volume = Math.random() * 1000000000 + 500000000;
            volumes.push(volume);
        }
        
        return { labels, prices, volumes };
    }

    // Get active indicators
    getActiveIndicators() {
        const activeButtons = document.querySelectorAll('.indicator-btn.active');
        return Array.from(activeButtons).map(btn => btn.dataset.indicator);
    }

    // Update chart legend
    updateChartLegend(data, indicators) {
        if (!this.elements.chartLegend) return;

        const legendItems = [];
        
        // Current price
        const currentPrice = data.prices[data.prices.length - 1];
        legendItems.push({
            label: 'Current Price',
            value: window.CryptoUtils.formatPrice(currentPrice),
            class: ''
        });
        
        // Add indicator values
        indicators.forEach(indicator => {
            let label, value, className = '';
            
            switch (indicator) {
                case 'rsi':
                    label = 'RSI (14)';
                    const rsi = Math.floor(Math.random() * 100);
                    value = rsi;
                    className = rsi > 70 ? 'negative' : rsi < 30 ? 'positive' : '';
                    break;
                case 'macd':
                    label = 'MACD';
                    const macd = (Math.random() - 0.5) * 1000;
                    value = macd.toFixed(2);
                    className = macd > 0 ? 'positive' : 'negative';
                    break;
                case 'sma':
                    label = 'SMA (20)';
                    const sma = currentPrice * (0.98 + Math.random() * 0.04);
                    value = window.CryptoUtils.formatPrice(sma);
                    className = sma > currentPrice ? 'positive' : 'negative';
                    break;
                case 'bollinger':
                    label = 'Bollinger Bands';
                    const bbUpper = currentPrice * 1.05;
                    const bbLower = currentPrice * 0.95;
                    value = `${window.CryptoUtils.formatPrice(bbUpper)} / ${window.CryptoUtils.formatPrice(bbLower)}`;
                    break;
            }
            
            if (label && value !== undefined) {
                legendItems.push({ label, value, class: className });
            }
        });
        
        const html = legendItems.map(item => `
            <div class="legend-item">
                <span class="legend-label">${item.label}</span>
                <span class="legend-value ${item.class}">${item.value}</span>
            </div>
        `).join('');
        
        this.elements.chartLegend.innerHTML = html;
    }

    // Toggle indicator
    toggleIndicator(button) {
        const indicator = button.dataset.indicator;
        
        // Toggle button state
        button.classList.toggle('active');
        
        // Update chart
        this.updateCurrentChart();
    }

    // Update current chart
    updateCurrentChart() {
        const coinId = this.elements.coinSelect ? this.elements.coinSelect.value : 'bitcoin';
        this.loadChartData(coinId);
    }

    // Switch prediction tab
    switchPredictionTab(button) {
        const tab = button.dataset.tab;
        
        // Update button states
        document.querySelectorAll('.tab-btn[data-tab]').forEach(btn => {
            btn.classList.toggle('active', btn === button);
        });
        
        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === tab + 'Term');
        });
    }

    // Switch mover tab
    switchMoverTab(button) {
        const mover = button.dataset.mover;
        
        // Update button states
        document.querySelectorAll('.tab-btn[data-mover]').forEach(btn => {
            btn.classList.toggle('active', btn === button);
        });
        
        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === mover);
        });
    }

    // Select coin from price table
    selectCoin(coinId) {
        this.selectedCoins.add(coinId);
        
        // Update coin select
        if (this.elements.coinSelect) {
            this.elements.coinSelect.value = coinId;
        }
        
        // Update chart
        this.loadChartData(coinId);
        
        console.log(`Selected coin: ${coinId}`);
    }

    // Show signal details
    showSignalDetails(coinId) {
        const signal = window.TradingSignals.getAllSignals().find(s => s.coinId === coinId);
        if (signal) {
            alert(`${signal.coinName} Signal:\nSignal: ${signal.signal.toUpperCase()}\nConfidence: ${signal.confidence}%\nPrice: ${window.CryptoUtils.formatPrice(signal.currentPrice)}\nReasoning: ${signal.reasoning.join(', ')}`);
        }
    }

    // Show prediction details
    showPredictionDetails(coinId) {
        const prediction = window.PricePredictions.getAllPredictions().find(p => p.coinId === coinId);
        if (prediction) {
            const shortPred = prediction.predictions['7d'];
            const longPred = prediction.predictions['90d'];
            
            alert(`${prediction.coinName} Predictions:\n\nShort-term (7d): ${window.CryptoUtils.formatPrice(shortPred.price)} (${window.CryptoUtils.formatPercentage(shortPred.change)})\nLong-term (90d): ${window.CryptoUtils.formatPrice(longPred.price)} (${window.CryptoUtils.formatPercentage(longPred.change)})\n\nTrend: ${prediction.trend.toUpperCase()}\nConfidence: ${prediction.confidence}%`);
        }
    }

    // Update signals display
    updateSignalsDisplay() {
        const signals = window.TradingSignals.getAllSignals();
        this.renderSignals(signals);
    }

    // Update chart timeframe
    updateChartTimeframe() {
        // In a real implementation, this would reload data with new timeframe
        this.updateCurrentChart();
    }

    // Update chart coin
    updateChartCoin() {
        const coinId = this.elements.coinSelect ? this.elements.coinSelect.value : 'bitcoin';
        this.loadChartData(coinId);
    }

    // Start data updates
    startDataUpdates() {
        // Update global market data every 2 minutes
        setInterval(() => {
            this.loadGlobalMarketData();
        }, 120000);
        
        // Update full data every 30 seconds
        this.updateInterval = setInterval(() => {
            this.updateAllData();
        }, this.updateFrequency);
        
        console.log('Data update intervals started');
    }

    // Update all data
    async updateAllData() {
        try {
            // Show refresh state
            this.elements.refreshBtn && this.elements.refreshBtn.classList.add('loading');
            
            // Update market data
            const topCoins = await window.CryptoAPI.getTopCryptocurrencies(50);
            if (topCoins && topCoins.length > 0) {
                this.marketData = new Map(topCoins.map(coin => [coin.id, coin]));
                this.renderPriceTable(topCoins);
            }
            
            // Update signals and predictions
            await this.generateSignalsAndPredictions();
            
            // Update market sentiment
            this.updateMarketSentiment();
            
            console.log('All data updated');
            
        } catch (error) {
            console.error('Failed to update data:', error);
        } finally {
            // Hide refresh state
            this.elements.refreshBtn && this.elements.refreshBtn.classList.remove('loading');
        }
    }

    // Refresh all data manually
    async refreshAllData() {
        await this.updateAllData();
        this.showNotification('Data refreshed successfully');
    }

    // Toggle theme
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        document.body.className = this.currentTheme + '-theme';
        
        // Update icon
        if (this.elements.themeIcon) {
            const iconName = this.currentTheme === 'dark' ? 'sun' : 'moon';
            this.elements.themeIcon.setAttribute('data-lucide', iconName);
            lucide.createIcons();
        }
        
        // Save theme preference
        localStorage.setItem('crypto-trader-theme', this.currentTheme);
        
        // Update charts
        setTimeout(() => {
            window.ChartManager.resizeCharts();
        }, 100);
        
        console.log(`Theme switched to: ${this.currentTheme}`);
    }

    // Load saved theme
    loadTheme() {
        const savedTheme = localStorage.getItem('crypto-trader-theme') || 'dark';
        this.currentTheme = savedTheme;
        document.body.className = this.currentTheme + '-theme';
        
        if (this.elements.themeIcon) {
            const iconName = savedTheme === 'dark' ? 'sun' : 'moon';
            this.elements.themeIcon.setAttribute('data-lucide', iconName);
            lucide.createIcons();
        }
    }

    // Show loading spinner
    showLoadingSpinner() {
        if (this.elements.loadingSpinner) {
            this.elements.loadingSpinner.classList.remove('hidden');
        }
    }

    // Hide loading spinner
    hideLoadingSpinner() {
        if (this.elements.loadingSpinner) {
            this.elements.loadingSpinner.classList.add('hidden');
        }
    }

    // Show loading state
    showLoadingState() {
        this.showLoadingSpinner();
        if (this.elements.refreshBtn) {
            this.elements.refreshBtn.disabled = true;
        }
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Simple notification system
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--surface-1);
            color: var(--text-primary);
            padding: 12px 20px;
            border-radius: 8px;
            border: 1px solid var(--border);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Show error
    showError(message) {
        this.showNotification(message, 'error');
        console.error(message);
    }

    // Get app statistics
    getStats() {
        return {
            initialized: this.isInitialized,
            selectedCoins: this.selectedCoins.size,
            marketDataSize: this.marketData.size,
            updateInterval: this.updateInterval ? 'active' : 'inactive',
            theme: this.currentTheme,
            updateFrequency: this.updateFrequency
        };
    }

    // Cleanup
    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        window.ChartManager.destroyAllCharts();
        
        // Clear data
        this.marketData.clear();
        this.analysisData.clear();
        this.priceData.clear();
        this.selectedCoins.clear();
        
        console.log('CryptoTrade Pro destroyed');
    }
}

// Initialize application when DOM is loaded
let cryptoApp;

document.addEventListener('DOMContentLoaded', () => {
    cryptoApp = new CryptoTradeApp();
});

// Export for global access
window.CryptoTradeApp = CryptoTradeApp;