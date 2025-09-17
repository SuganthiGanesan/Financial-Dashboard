// API URLs (These are free, public APIs)
const CRYPTO_API = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana&order=market_cap_desc&per_page=10&page=1&sparkline=false';
const STOCK_API = 'https://query1.finance.yahoo.com/v7/finance/quote?symbols=%5EGSPC,%5EIXIC'; // S&P 500 & NASDAQ
const FOREX_API = 'https://api.exchangerate-api.com/v4/latest/USD';

// DOM Elements
const cryptoContainer = document.getElementById('crypto-container');
const stocksContainer = document.getElementById('stocks-container');
const forexContainer = document.getElementById('forex-container');
const ctx = document.getElementById('price-chart').getContext('2d');

let priceChart; // Variable to hold our Chart.js instance

// Main function to initialize the dashboard
async function initDashboard() {
    try {
        await fetchCryptoData();
        await fetchStockData();
        await fetchForexData();
        await renderChart(); // Render the chart last
    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

// 1. Fetch and Display Crypto Data
async function fetchCryptoData() {
    const response = await fetch(CRYPTO_API);
    const data = await response.json();
    cryptoContainer.innerHTML = ''; // Clear loading text

    data.forEach(coin => {
        const changeClass = coin.price_change_percentage_24h >= 0 ? 'positive' : 'negative';
        const cryptoElement = document.createElement('div');
        cryptoElement.innerHTML = `
            <span><strong>${coin.symbol.toUpperCase()}</strong>: $${coin.current_price.toFixed(2)}</span>
            <span class="${changeClass}">${coin.price_change_percentage_24h.toFixed(2)}%</span>
        `;
        cryptoContainer.appendChild(cryptoElement);
    });
}

// 2. Fetch and Display Stock Index Data (Uses a different API structure)
async function fetchStockData() {
    const response = await fetch(STOCK_API);
    const data = await response.json();
    const indexes = data.quoteResponse.result;
    stocksContainer.innerHTML = '';

    indexes.forEach(index => {
        const change = index.regularMarketChangePercent;
        const changeClass = change >= 0 ? 'positive' : 'negative';
        const stockElement = document.createElement('div');
        stockElement.innerHTML = `
            <span><strong>${index.symbol}</strong>: $${index.regularMarketPrice.toFixed(2)}</span>
            <span class="${changeClass}">${change.toFixed(2)}%</span>
        `;
        stocksContainer.appendChild(stockElement);
    });
}

// 3. Fetch and Display Forex Data
async function fetchForexData() {
    const response = await fetch(FOREX_API);
    const data = await response.json();
    const rates = data.rates;
    forexContainer.innerHTML = '';

    // Display a few key currencies
    const currencies = ['EUR', 'GBP', 'JPY', 'CAD'];
    currencies.forEach(currency => {
        const forexElement = document.createElement('div');
        forexElement.innerHTML = `
            <span><strong>${currency}</strong></span>
            <span>${rates[currency].toFixed(4)}</span>
        `;
        forexContainer.appendChild(forexElement);
    });
}

// 4. Create the Historical Price Chart with Chart.js
async function renderChart() {
    // Fetch historical data for Bitcoin
    const response = await fetch('https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=7');
    const data = await response.json();
    const prices = data.prices;

    const labels = prices.map(pricePoint => new Date(pricePoint[0]).toLocaleDateString());
    const dataPoints = prices.map(pricePoint => pricePoint[1]);

    // Create or update the chart
    if (priceChart) {
        priceChart.destroy();
    }
    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Bitcoin Price (USD)',
                data: dataPoints,
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1,
                fill: false
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: '7-Day Price History' }
            }
        }
    });
}

// Initialize the dashboard when the page loads
initDashboard();

// Optional: Add a button to refresh all data
const refreshBtn = document.createElement('button');
 refreshBtn.textContent = 'Refresh Data';
refreshBtn.addEventListener('click', initDashboard);
document.body.appendChild(refreshBtn);