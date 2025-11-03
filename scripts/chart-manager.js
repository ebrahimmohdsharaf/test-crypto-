// Chart Manager Module for CryptoTrade Pro
// Handles all interactive charts and visualizations using Chart.js

class ChartManager {
    constructor() {
        this.charts = new Map();
        this.defaultOptions = this.getDefaultChartOptions();
        this.colors = {
            primary: '#2563EB',
            success: '#16A34A',
            error: '#DC2626',
            warning: '#D97706',
            info: '#06B6D4',
            gray: '#6B7280',
            lightGray: '#9CA3AF'
        };
    }

    // Get default chart configuration
    getDefaultChartOptions() {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(17, 17, 17, 0.95)',
                    titleColor: '#E5E5E5',
                    bodyColor: '#E5E5E5',
                    borderColor: '#404040',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed.y;
                            if (context.dataset.type === 'line') {
                                return `${context.dataset.label}: ${window.CryptoUtils.formatPrice(value)}`;
                            }
                            return `${context.dataset.label}: ${value}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: true,
                    grid: {
                        color: 'rgba(64, 64, 64, 0.3)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#A3A3A3',
                        font: {
                            size: 12
                        }
                    }
                },
                y: {
                    display: true,
                    grid: {
                        color: 'rgba(64, 64, 64, 0.3)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#A3A3A3',
                        font: {
                            size: 12
                        },
                        callback: function(value) {
                            return window.CryptoUtils.formatPrice(value);
                        }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            },
            elements: {
                point: {
                    radius: 0,
                    hoverRadius: 6
                },
                line: {
                    tension: 0.1,
                    borderWidth: 2
                }
            }
        };
    }

    // Create main price chart with technical indicators
    createPriceChart(canvasId, data, indicators = []) {
        try {
            const ctx = document.getElementById(canvasId);
            if (!ctx) {
                throw new Error(`Canvas element with id '${canvasId}' not found`);
            }

            // Destroy existing chart
            if (this.charts.has(canvasId)) {
                this.charts.get(canvasId).destroy();
            }

            const chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.labels,
                    datasets: this.createPriceDatasets(data, indicators)
                },
                options: this.getPriceChartOptions(indicators)
            });

            this.charts.set(canvasId, chart);
            return chart;

        } catch (error) {
            console.error(`Failed to create price chart for ${canvasId}:`, error);
            throw error;
        }
    }

    // Create datasets for price chart
    createPriceDatasets(data, indicators) {
        const datasets = [];

        // Main price line
        datasets.push({
            label: 'Price',
            data: data.prices,
            borderColor: this.colors.primary,
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            fill: false,
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4
        });

        // Add technical indicators
        indicators.forEach(indicator => {
            switch (indicator) {
                case 'sma':
                    if (data.sma) {
                        datasets.push({
                            label: 'SMA (20)',
                            data: data.sma,
                            borderColor: this.colors.warning,
                            backgroundColor: 'transparent',
                            borderWidth: 1,
                            borderDash: [5, 5],
                            pointRadius: 0
                        });
                    }
                    break;

                case 'ema':
                    if (data.ema) {
                        datasets.push({
                            label: 'EMA (20)',
                            data: data.ema,
                            borderColor: this.colors.info,
                            backgroundColor: 'transparent',
                            borderWidth: 1,
                            borderDash: [3, 3],
                            pointRadius: 0
                        });
                    }
                    break;

                case 'bollinger':
                    if (data.bollingerUpper && data.bollingerLower) {
                        datasets.push({
                            label: 'Bollinger Upper',
                            data: data.bollingerUpper,
                            borderColor: this.colors.success,
                            backgroundColor: 'transparent',
                            borderWidth: 1,
                            borderDash: [2, 2],
                            pointRadius: 0
                        });

                        datasets.push({
                            label: 'Bollinger Lower',
                            data: data.bollingerLower,
                            borderColor: this.colors.error,
                            backgroundColor: 'transparent',
                            borderWidth: 1,
                            borderDash: [2, 2],
                            pointRadius: 0
                        });

                        // Bollinger Bands fill
                        datasets.push({
                            label: 'Bollinger Bands',
                            data: data.bollingerUpper,
                            borderColor: 'transparent',
                            backgroundColor: 'rgba(22, 163, 74, 0.1)',
                            fill: '+1',
                            pointRadius: 0
                        });
                    }
                    break;
            }
        });

        return datasets;
    }

    // Get price chart options
    getPriceChartOptions(indicators) {
        const options = { ...this.defaultOptions };

        options.scales.y.ticks.callback = function(value) {
            return window.CryptoUtils.formatPrice(value);
        };

        // Add RSI scale if RSI indicator is included
        if (indicators.includes('rsi') || indicators.includes('macd')) {
            options.scales.rsi = {
                type: 'linear',
                display: true,
                position: 'right',
                max: 100,
                min: 0,
                grid: {
                    color: 'rgba(64, 64, 64, 0.3)',
                    drawBorder: false
                },
                ticks: {
                    color: '#A3A3A3',
                    font: {
                        size: 12
                    }
                }
            };
        }

        return options;
    }

    // Create volume chart
    createVolumeChart(canvasId, data) {
        try {
            const ctx = document.getElementById(canvasId);
            if (!ctx) return null;

            if (this.charts.has(canvasId)) {
                this.charts.get(canvasId).destroy();
            }

            const chart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'Volume',
                        data: data.volumes,
                        backgroundColor: 'rgba(37, 99, 235, 0.6)',
                        borderColor: this.colors.primary,
                        borderWidth: 1
                    }]
                },
                options: {
                    ...this.defaultOptions,
                    scales: {
                        x: {
                            ...this.defaultOptions.scales.x,
                            display: false
                        },
                        y: {
                            ...this.defaultOptions.scales.y,
                            ticks: {
                                ...this.defaultOptions.scales.y.ticks,
                                callback: function(value) {
                                    return window.CryptoUtils.formatNumber(value);
                                }
                            }
                        }
                    }
                }
            });

            this.charts.set(canvasId, chart);
            return chart;

        } catch (error) {
            console.error(`Failed to create volume chart for ${canvasId}:`, error);
            return null;
        }
    }

    // Create sparkline chart (small inline chart)
    createSparkline(canvasId, data, color = null) {
        try {
            const ctx = document.getElementById(canvasId);
            if (!ctx) return null;

            // Calculate color based on trend
            if (!color) {
                const first = data[0];
                const last = data[data.length - 1];
                color = last >= first ? this.colors.success : this.colors.error;
            }

            const chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.map((_, i) => i),
                    datasets: [{
                        data: data,
                        borderColor: color,
                        backgroundColor: 'transparent',
                        borderWidth: 1,
                        pointRadius: 0,
                        fill: false
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            enabled: false
                        }
                    },
                    scales: {
                        x: {
                            display: false
                        },
                        y: {
                            display: false
                        }
                    },
                    elements: {
                        point: {
                            radius: 0
                        }
                    },
                    animation: {
                        duration: 0
                    }
                }
            });

            return chart;

        } catch (error) {
            console.error(`Failed to create sparkline for ${canvasId}:`, error);
            return null;
        }
    }

    // Create MACD chart
    createMACDChart(canvasId, data) {
        try {
            const ctx = document.getElementById(canvasId);
            if (!ctx || !data.macd) return null;

            if (this.charts.has(canvasId)) {
                this.charts.get(canvasId).destroy();
            }

            const chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.labels,
                    datasets: [
                        {
                            label: 'MACD',
                            data: data.macd,
                            borderColor: this.colors.primary,
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            pointRadius: 0
                        },
                        {
                            label: 'Signal',
                            data: data.signal,
                            borderColor: this.colors.warning,
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            pointRadius: 0
                        },
                        {
                            label: 'Histogram',
                            data: data.histogram,
                            borderColor: 'transparent',
                            backgroundColor: 'rgba(107, 114, 128, 0.3)',
                            fill: true,
                            pointRadius: 0
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                color: '#A3A3A3',
                                font: {
                                    size: 11
                                }
                            }
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false
                        }
                    },
                    scales: {
                        x: this.defaultOptions.scales.x,
                        y: {
                            display: true,
                            grid: this.defaultOptions.scales.y.grid,
                            ticks: this.defaultOptions.scales.y.ticks
                        }
                    }
                }
            });

            this.charts.set(canvasId, chart);
            return chart;

        } catch (error) {
            console.error(`Failed to create MACD chart for ${canvasId}:`, error);
            return null;
        }
    }

    // Create RSI chart
    createRSIChart(canvasId, data) {
        try {
            const ctx = document.getElementById(canvasId);
            if (!ctx || !data.rsi) return null;

            if (this.charts.has(canvasId)) {
                this.charts.get(canvasId).destroy();
            }

            const chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'RSI',
                        data: data.rsi,
                        borderColor: this.colors.warning,
                        backgroundColor: 'rgba(217, 119, 6, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        pointRadius: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: this.defaultOptions.scales.x,
                        y: {
                            display: true,
                            min: 0,
                            max: 100,
                            grid: this.defaultOptions.scales.y.grid,
                            ticks: {
                                color: '#A3A3A3',
                                callback: function(value) {
                                    return value;
                                }
                            }
                        }
                    }
                }
            });

            // Add overbought/oversold lines
            chart.options.plugins.annotation = {
                annotations: {
                    overbought: {
                        type: 'line',
                        yMin: 70,
                        yMax: 70,
                        borderColor: this.colors.error,
                        borderWidth: 1,
                        borderDash: [5, 5]
                    },
                    oversold: {
                        type: 'line',
                        yMin: 30,
                        yMax: 30,
                        borderColor: this.colors.success,
                        borderWidth: 1,
                        borderDash: [5, 5]
                    }
                }
            };

            this.charts.set(canvasId, chart);
            return chart;

        } catch (error) {
            console.error(`Failed to create RSI chart for ${canvasId}:`, error);
            return null;
        }
    }

    // Update chart data
    updateChart(canvasId, newData, indicators = []) {
        try {
            const chart = this.charts.get(canvasId);
            if (!chart) {
                throw new Error(`Chart with id '${canvasId}' not found`);
            }

            chart.data.labels = newData.labels;
            
            // Update datasets based on chart type
            if (chart.config.type === 'line' && chart.data.datasets[0].label === 'Price') {
                chart.data.datasets = this.createPriceDatasets(newData, indicators);
            } else {
                // Update first dataset for other chart types
                chart.data.datasets[0].data = newData.prices || newData.volumes || newData.rsi || newData.macd;
            }

            chart.update('active');
            return true;

        } catch (error) {
            console.error(`Failed to update chart ${canvasId}:`, error);
            return false;
        }
    }

    // Destroy chart
    destroyChart(canvasId) {
        try {
            const chart = this.charts.get(canvasId);
            if (chart) {
                chart.destroy();
                this.charts.delete(canvasId);
                return true;
            }
            return false;
        } catch (error) {
            console.error(`Failed to destroy chart ${canvasId}:`, error);
            return false;
        }
    }

    // Destroy all charts
    destroyAllCharts() {
        try {
            for (const [canvasId, chart] of this.charts.entries()) {
                chart.destroy();
            }
            this.charts.clear();
            console.log('All charts destroyed');
            return true;
        } catch (error) {
            console.error('Failed to destroy all charts:', error);
            return false;
        }
    }

    // Get chart instance
    getChart(canvasId) {
        return this.charts.get(canvasId);
    }

    // Resize charts
    resizeCharts() {
        try {
            for (const [canvasId, chart] of this.charts.entries()) {
                chart.resize();
            }
            return true;
        } catch (error) {
            console.error('Failed to resize charts:', error);
            return false;
        }
    }

    // Export chart as image
    exportChartAsImage(canvasId, filename = 'chart') {
        try {
            const chart = this.charts.get(canvasId);
            if (!chart) {
                throw new Error(`Chart with id '${canvasId}' not found`);
            }

            const url = chart.toBase64Image();
            const link = document.createElement('a');
            link.download = `${filename}.png`;
            link.href = url;
            link.click();

            return true;

        } catch (error) {
            console.error(`Failed to export chart ${canvasId}:`, error);
            return false;
        }
    }

    // Get chart statistics
    getChartStats() {
        const stats = {
            totalCharts: this.charts.size,
            chartTypes: {},
            activeCharts: 0
        };

        for (const [canvasId, chart] of this.charts.entries()) {
            const type = chart.config.type;
            stats.chartTypes[type] = (stats.chartTypes[type] || 0) + 1;
            
            if (chart.data.datasets.length > 0) {
                stats.activeCharts++;
            }
        }

        return stats;
    }

    // Generate sample data for testing
    generateSampleData(days = 30) {
        const labels = [];
        const prices = [];
        const volumes = [];
        
        let currentPrice = 50000; // Starting price for Bitcoin
        
        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - (days - i));
            labels.push(date.toLocaleDateString());
            
            // Generate realistic price movement
            const change = (Math.random() - 0.5) * 0.1; // ±5% daily change
            currentPrice *= (1 + change);
            prices.push(currentPrice);
            
            // Generate volume (usually correlated with price volatility)
            const volume = Math.random() * 1000000000 + 500000000;
            volumes.push(volume);
        }
        
        return {
            labels,
            prices,
            volumes
        };
    }

    // Animation helpers
    animateChartIn(canvasId) {
        const chart = this.charts.get(canvasId);
        if (chart) {
            chart.options.animation = {
                duration: 1000,
                easing: 'easeOutQuart'
            };
            chart.update();
        }
    }
}

// Create global chart manager instance
const chartManager = new ChartManager();

// Export for use in other modules
window.ChartManager = chartManager;