import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMarketData } from '../context/MarketDataContext';
import { 
  FiHome, FiPieChart, FiTrendingUp, FiDollarSign, 
  FiBarChart2, FiSettings, FiLogOut, FiMenu, FiX,
  FiChevronDown, FiSearch, FiBell, FiUser, FiRefreshCw
} from 'react-icons/fi';
import MarketChart from '../components/MarketChart';

// Default watchlist symbols
const DEFAULT_WATCHLIST = [
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'AAPL', name: 'Apple' },
  { symbol: 'GOOGL', name: 'Alphabet' },
  { symbol: 'AMZN', name: 'Amazon' },
  { symbol: 'META', name: 'Meta' },
  { symbol: 'TSLA', name: 'Tesla' },
];

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-5 h-5" />, path: '/dashboard' },
  { id: 'portfolio', label: 'Portfolio', icon: <FiPieChart className="w-5 h-5" />, path: '/portfolio' },
  { id: 'market', label: 'Market', icon: <FiTrendingUp className="w-5 h-5" />, path: '/market' },
  { id: 'transactions', label: 'Transactions', icon: <FiDollarSign className="w-5 h-5" />, path: '/transactions' },
  { id: 'analysis', label: 'Analysis', icon: <FiBarChart2 className="w-5 h-5" />, path: '/analysis' },
];


const Dashboard = () => {
  const { user, logout } = useAuth();
  const {
    watchlist,
    topGainers,
    topLosers,
    chartData,
    selectedSymbol,
    loading,
    error,
    refreshData,
    setSelectedSymbol,
  } = useMarketData();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();
  
  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await refreshData();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleNavClick = (item) => {
    setActiveTab(item.id);
    navigate(item.path);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  // Close sidebar when clicking outside or when route changes
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sidebarOpen && !event.target.closest('.sidebar')) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [sidebarOpen]);
  
  // Show loading state if any data is loading
  const isLoading = loading.watchlist || loading.gainersLosers || loading.chart;

  return (
    <div className="flex h-screen bg-primary text-text-primary overflow-hidden">
      {/* Mobile sidebar backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-secondary border-r border-glass-border transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out`}
        initial={{ x: '-100%' }}
        animate={{ x: sidebarOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-glass-border">
            <div className="text-2xl font-bold bg-gradient-to-r from-accent-teal to-accent-purple bg-clip-text text-transparent">
              WealthVista
            </div>
            <div className="text-xs text-text-secondary mt-1">Premium Portfolio</div>
          </div>

          <nav className="flex-1 overflow-y-auto py-4 px-3">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavClick(item)}
                    className={`w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === item.id ? 'bg-glass text-accent-teal' : 'text-text-secondary hover:bg-glass hover:text-text-primary'}`}
                  >
                    <span className="mr-3">{item.icon}</span>
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-8 px-1">
              <button className="w-full bg-gradient-to-r from-accent-teal to-accent-purple text-primary font-semibold py-3 px-6 rounded-full flex items-center justify-center hover:shadow-glow transition-all">
                <FiBarChart2 className="mr-2" />
                Analyze Portfolio
              </button>
            </div>
          </nav>

          <div className="p-4 border-t border-glass-border">
            <div className="flex items-center justify-between p-3 rounded-xl bg-glass">
              <div className="flex items-center">
                <div className="h-9 w-9 rounded-full bg-accent-teal/20 flex items-center justify-center text-accent-teal">
                  <FiUser className="h-5 w-5" />
                </div>
                <div className="ml-3">
                  <div className="text-sm font-medium">{user?.name || 'User'}</div>
                  <div className="text-xs text-text-secondary">Premium Member</div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg hover:bg-glass/50 text-text-secondary hover:text-text-primary transition-colors"
                title="Sign out"
              >
                <FiLogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top navigation */}
        <header className="bg-secondary border-b border-glass-border">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                className="lg:hidden p-2 rounded-lg text-text-secondary hover:bg-glass hover:text-text-primary focus:outline-none"
                onClick={toggleSidebar}
              >
                <span className="sr-only">Open sidebar</span>
                {sidebarOpen ? (
                  <FiX className="h-6 w-6" />
                ) : (
                  <FiMenu className="h-6 w-6" />
                )}
              </button>
              <h1 className="ml-2 text-xl font-semibold hidden sm:block">
                {navItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
              </h1>
            </div>

            <div className="flex-1 max-w-2xl mx-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-text-secondary" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2.5 bg-glass border border-glass-border rounded-xl text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-teal/50 focus:border-transparent transition-all"
                  placeholder="Search stocks, indices, or assets..."
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button className="p-2 rounded-lg text-text-secondary hover:bg-glass hover:text-text-primary focus:outline-none relative">
                <FiBell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-accent-teal rounded-full"></span>
              </button>
              <div className="hidden md:flex items-center space-x-2 p-1 rounded-lg hover:bg-glass cursor-pointer">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-accent-teal to-accent-purple flex items-center justify-center text-primary font-semibold text-sm">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="hidden lg:block">
                  <div className="text-sm font-medium">{user?.name || 'User'}</div>
                  <div className="text-xs text-text-secondary">Premium</div>
                </div>
                <FiChevronDown className="h-4 w-4 text-text-secondary hidden lg:block" />
              </div>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-primary to-secondary">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <h2 className="text-2xl font-bold">Market Overview</h2>
              <div className="flex items-center gap-3">
                <div className="text-sm text-text-secondary flex items-center">
                  <span>Last updated: {new Date().toLocaleTimeString()}</span>
                </div>
                <button
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className={`p-2 rounded-lg hover:bg-glass transition-colors ${isRefreshing ? 'animate-spin' : ''}`}
                  title="Refresh data"
                >
                  <FiRefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Watchlist Grid */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">Your Watchlist</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading.watchlist ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="bg-glass border border-glass-border rounded-2xl p-5 animate-pulse">
                      <div className="h-6 bg-glass/50 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-glass/50 rounded w-1/2 mb-3"></div>
                      <div className="h-1 bg-gradient-to-r from-accent-teal/10 to-accent-purple/10 rounded-full"></div>
                    </div>
                  ))
                ) : error ? (
                  <div className="col-span-3 p-4 text-center text-danger">
                    {error}
                  </div>
                ) : (
                  watchlist.map((stock) => (
                    <motion.div
                      key={stock.symbol}
                      className="bg-glass border border-glass-border rounded-2xl p-5 hover:shadow-glow transition-all cursor-pointer"
                      whileHover={{ y: -5 }}
                      onClick={() => setSelectedSymbol(stock.symbol)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{stock.symbol}</h4>
                          <p className="text-sm text-text-secondary">
                            {DEFAULT_WATCHLIST.find(s => s.symbol === stock.symbol)?.name || stock.name || 'N/A'}
                          </p>
                        </div>
                        <div className={`text-right ${stock.change >= 0 ? 'text-success' : 'text-danger'}`}>
                          <div className="font-bold">${stock.price.toFixed(2)}</div>
                          <div className="text-sm">
                            {stock.change >= 0 ? '↑' : '↓'} {Math.abs(stock.change).toFixed(2)} ({Math.abs(stock.changePercent).toFixed(2)}%)
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 h-1 bg-gradient-to-r from-accent-teal/30 to-accent-purple/30 rounded-full"></div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Market Movers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-glass border border-glass-border rounded-2xl p-5">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-success">
                  <FiTrendingUp className="mr-2" /> Top Gainers
                </h3>
                <div className="space-y-3">
                  {loading.gainersLosers ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="p-3">
                        <div className="h-4 bg-glass/50 rounded w-3/4 mb-1"></div>
                        <div className="h-3 bg-glass/30 rounded w-1/2"></div>
                      </div>
                    ))
                  ) : topGainers.length > 0 ? (
                    topGainers.slice(0, 3).map((stock, index) => (
                      <div key={index} className="flex justify-between items-center p-3 rounded-xl hover:bg-glass/50 transition-colors">
                        <div>
                          <div className="font-medium">{stock.symbol}</div>
                          <div className="text-sm text-text-secondary">{stock.name || stock.symbol}</div>
                        </div>
                        <div className="text-success font-semibold">+{stock.changePercent.toFixed(2)}%</div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-text-secondary text-sm">No gainers data available</div>
                  )}
                </div>
              </div>

              <div className="bg-glass border border-glass-border rounded-2xl p-5">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-danger">
                  <FiTrendingDown className="mr-2" /> Top Losers
                </h3>
                <div className="space-y-3">
                  {loading.gainersLosers ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="p-3">
                        <div className="h-4 bg-glass/50 rounded w-3/4 mb-1"></div>
                        <div className="h-3 bg-glass/30 rounded w-1/2"></div>
                      </div>
                    ))
                  ) : topLosers.length > 0 ? (
                    topLosers.slice(0, 3).map((stock, index) => (
                      <div key={index} className="flex justify-between items-center p-3 rounded-xl hover:bg-glass/50 transition-colors">
                        <div>
                          <div className="font-medium">{stock.symbol}</div>
                          <div className="text-sm text-text-secondary">{stock.name || stock.symbol}</div>
                        </div>
                        <div className="text-danger font-semibold">{stock.changePercent.toFixed(2)}%</div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-text-secondary text-sm">No losers data available</div>
                  )}
                </div>
              </div>
            </div>

            {/* Market Trends Chart */}
            <div className="bg-glass border border-glass-border rounded-2xl p-5 mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Market Trends</h3>
                <div className="mt-2 sm:mt-0">
                  <select
                    value={selectedSymbol}
                    onChange={(e) => setSelectedSymbol(e.target.value)}
                    className="bg-glass border border-glass-border text-text-primary text-sm rounded-lg block w-full p-2.5 focus:ring-2 focus:ring-accent-teal/50 focus:border-transparent"
                    disabled={loading.chart}
                  >
                    {DEFAULT_WATCHLIST.map((stock) => (
                      <option key={stock.symbol} value={stock.symbol}>
                        {stock.symbol} - {stock.name}
                      </option>
                    ))}
                    <option value="SPY">S&P 500</option>
                    <option value="QQQ">NASDAQ 100</option>
                    <option value="DIA">DOW 30</option>
                  </select>
                </div>
              </div>
              <div className="h-80 w-full">
                <MarketChart data={chartData} loading={loading.chart} symbol={selectedSymbol} />
              </div>
            </div>

            {/* Recent News */}
            <div className="bg-glass border border-glass-border rounded-2xl p-5">
              <h3 className="text-lg font-semibold mb-4">Market News</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3].map((item) => (
                  <motion.div 
                    key={item} 
                    className="bg-glass/50 border border-glass-border rounded-xl p-4 hover:shadow-glow transition-all cursor-pointer"
                    whileHover={{ y: -3 }}
                  >
                    <div className="h-40 bg-gradient-to-br from-accent-teal/10 to-accent-purple/10 rounded-lg mb-3"></div>
                    <h4 className="font-medium mb-1">Market Update: {selectedStock} shows strong growth</h4>
                    <p className="text-sm text-text-secondary line-clamp-2">
                      The {selectedStock} index has shown significant growth in the past week, with technology and finance sectors leading the rally.
                    </p>
                    <div className="flex items-center mt-3 text-xs text-text-secondary">
                      <span>2 hours ago</span>
                      <span className="mx-2">•</span>
                      <span>Market Watch</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
