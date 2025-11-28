import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for existing session on initial load
    const user = JSON.parse(localStorage.getItem('wealthvista_user'));
    if (user) {
      setUser(user);
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    // In a real app, you would make an API call here
    return new Promise((resolve) => {
      setTimeout(() => {
        const userData = {
          id: '1',
          name: credentials.username,
          email: `${credentials.username}@wealthvista.com`,
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(credentials.username)}&background=36FFD2&color=0A0F14`
        };
        
        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem('wealthvista_user', JSON.stringify(userData));
        resolve(userData);
      }, 1000);
    });
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('wealthvista_user');
    navigate('/login');
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
