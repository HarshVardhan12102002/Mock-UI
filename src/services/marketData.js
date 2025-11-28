// Replace with your Alpha Vantage API key (get one for free at https://www.alphavantage.co/)
const API_KEY = 'YOUR_ALPHA_VANTAGE_API_KEY';
const BASE_URL = 'https://www.alphavantage.co/query';

// Cache for storing API responses
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

async function fetchWithCache(url) {
  const now = Date.now();
  const cached = cache.get(url);
  
  if (cached && (now - cached.timestamp < CACHE_DURATION)) {
    return cached.data;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response was not ok');
    
    const data = await response.json();
    cache.set(url, { data, timestamp: now });
    return data;
  } catch (error) {
    console.error('Error fetching data:', error);
    throw error;
  }
}

export async function getStockQuote(symbol) {
  const url = `${BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEY}`;
  const data = await fetchWithCache(url);
  
  if (data['Global Quote']) {
    const quote = data['Global Quote'];
    return {
      symbol: quote['01. symbol'],
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      volume: parseInt(quote['06. volume']),
      latestTradingDay: quote['07. latest trading day']
    };
  }
  
  throw new Error('Invalid stock symbol or API response');
}

export async function getIntradayData(symbol, interval = '5min', outputSize = 'compact') {
  const url = `${BASE_URL}?function=TIME_SERIES_INTRADAY&symbol=${symbol}&interval=${interval}&outputsize=${outputSize}&apikey=${API_KEY}`;
  const data = await fetchWithCache(url);
  
  const timeSeries = data[`Time Series (${interval})`];
  if (!timeSeries) throw new Error('No time series data found');
  
  return Object.entries(timeSeries).map(([timestamp, values]) => ({
    timestamp,
    open: parseFloat(values['1. open']),
    high: parseFloat(values['2. high']),
    low: parseFloat(values['3. low']),
    close: parseFloat(values['4. close']),
    volume: parseInt(values['5. volume'])
  }));
}

export async function getTopGainersLosers() {
  const url = `https://www.alphavantage.co/query?function=TOP_GAINERS_LOSERS&apikey=${API_KEY}`;
  const data = await fetchWithCache(url);
  
  return {
    topGainers: data.top_gainers?.map(stock => ({
      symbol: stock.ticker,
      name: stock.ticker, // Alpha Vantage doesn't provide company names in this endpoint
      price: parseFloat(stock.price),
      change: parseFloat(stock.change_amount),
      changePercent: parseFloat(stock.change_percentage.replace('%', ''))
    })) || [],
    
    topLosers: data.top_losers?.map(stock => ({
      symbol: stock.ticker,
      name: stock.ticker,
      price: parseFloat(stock.price),
      change: parseFloat(stock.change_amount),
      changePercent: parseFloat(stock.change_percentage.replace('%', ''))
    })) || []
  };
}

export async function getWatchlistData(symbols = []) {
  const results = await Promise.allSettled(
    symbols.map(symbol => getStockQuote(symbol))
  );
  
  return results
    .filter(result => result.status === 'fulfilled')
    .map(result => result.value);
}

// Helper function to format numbers with commas and 2 decimal places
const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
};

// Helper function to format percentage changes
const formatChange = (change, changePercent) => {
  const isPositive = change >= 0;
  const symbol = isPositive ? '↑' : '↓';
  const colorClass = isPositive ? 'text-success' : 'text-danger';
  
  return (
    <span className={colorClass}>
      {symbol} {formatNumber(Math.abs(change))} ({Math.abs(changePercent).toFixed(2)}%)
    </span>
  );
};

export { formatNumber, formatChange };
