import { createContext, useContext, useState, useEffect } from 'react';
import { getWatchlistData, getTopGainersLosers, getIntradayData } from '../services/marketData';

const MarketDataContext = createContext(null);

// Default watchlist symbols
const DEFAULT_WATCHLIST = ['MSFT', 'AAPL', 'GOOGL', 'AMZN', 'META', 'TSLA'];
const DEFAULT_INDEX = 'SPY'; // S&P 500 ETF as default index

export const MarketDataProvider = ({ children }) => {
  const [watchlist, setWatchlist] = useState([]);
  const [topGainers, setTopGainers] = useState([]);
  const [topLosers, setTopLosers] = useState([]);
  const [chartData, setChartData] = useState(null);
  const [selectedSymbol, setSelectedSymbol] = useState(DEFAULT_INDEX);
  const [loading, setLoading] = useState({
    watchlist: true,
    gainersLosers: true,
    chart: true
  });
  const [error, setError] = useState(null);

  // Fetch watchlist data
  const fetchWatchlist = async () => {
    try {
      setLoading(prev => ({ ...prev, watchlist: true }));
      const data = await getWatchlistData(DEFAULT_WATCHLIST);
      setWatchlist(data);
    } catch (err) {
      console.error('Error fetching watchlist:', err);
      setError('Failed to load watchlist data');
    } finally {
      setLoading(prev => ({ ...prev, watchlist: false }));
    }
  };

  // Fetch top gainers and losers
  const fetchGainersLosers = async () => {
    try {
      setLoading(prev => ({ ...prev, gainersLosers: true }));
      const { topGainers, topLosers } = await getTopGainersLosers();
      setTopGainers(topGainers);
      setTopLosers(topLosers);
    } catch (err) {
      console.error('Error fetching gainers/losers:', err);
      setError('Failed to load market movers');
    } finally {
      setLoading(prev => ({ ...prev, gainersLosers: false }));
    }
  };

  // Fetch chart data for selected symbol
  const fetchChartData = async (symbol = selectedSymbol) => {
    try {
      setLoading(prev => ({ ...prev, chart: true }));
      const data = await getIntradayData(symbol, '5min', 'compact');
      
      // Process data for Chart.js
      const labels = data.map(item => {
        const date = new Date(item.timestamp);
        return date.toLocaleTimeString();
      }).reverse();
      
      const prices = data.map(item => item.close).reverse();
      
      setChartData({
        labels,
        datasets: [
          {
            label: symbol,
            data: prices,
            borderColor: '#36FFD2',
            backgroundColor: 'rgba(54, 255, 210, 0.1)',
            borderWidth: 2,
            tension: 0.4,
            fill: true,
            pointRadius: 0,
          },
        ],
      });
      
      setSelectedSymbol(symbol);
    } catch (err) {
      console.error('Error fetching chart data:', err);
      setError('Failed to load chart data');
    } finally {
      setLoading(prev => ({ ...prev, chart: false }));
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchWatchlist();
    fetchGainersLosers();
    fetchChartData(selectedSymbol);
    
    // Set up refresh interval (every 5 minutes)
    const interval = setInterval(() => {
      fetchWatchlist();
      fetchGainersLosers();
      fetchChartData(selectedSymbol);
    }, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Refresh all data
  const refreshData = () => {
    fetchWatchlist();
    fetchGainersLosers();
    fetchChartData(selectedSymbol);
  };

  return (
    <MarketDataContext.Provider
      value={{
        watchlist,
        topGainers,
        topLosers,
        chartData,
        selectedSymbol,
        loading,
        error,
        refreshData,
        setSelectedSymbol: (symbol) => {
          setSelectedSymbol(symbol);
          fetchChartData(symbol);
        },
      }}
    >
      {children}
    </MarketDataContext.Provider>
  );
};

export const useMarketData = () => {
  const context = useContext(MarketDataContext);
  if (!context) {
    throw new Error('useMarketData must be used within a MarketDataProvider');
  }
  return context;
};
