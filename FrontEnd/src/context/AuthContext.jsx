import { createContext, useEffect, useState } from 'react';
import { getMe, login as loginRequest, register as registerRequest } from '../services/authService.js';
import { clearAuthToken, getAuthToken, storeAuthToken } from '../utils/authToken.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sessionError, setSessionError] = useState('');
  const [isLoading, setIsLoading] = useState(() => Boolean(getAuthToken()));

  useEffect(() => {
    let active = true;
    const token = getAuthToken();

    const handleUnauthorized = () => {
      clearAuthToken();
      setUser(null);
      setIsLoading(false);
    };
    window.addEventListener('tiffinsync:unauthorized', handleUnauthorized);

    if (token) {
      getMe()
        .then((currentUser) => {
          if (active) {
            setUser(currentUser);
            setSessionError('');
          }
        })
        .catch((error) => {
          if (active) {
            if (error.status === 401) {
              clearAuthToken();
              setUser(null);
            } else {
              setSessionError(error.message);
            }
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }

    return () => {
      active = false;
      window.removeEventListener('tiffinsync:unauthorized', handleUnauthorized);
    };
  }, []);

  async function login(credentials) {
    const result = await loginRequest(credentials);
    storeAuthToken(result.token);
    setUser(result.user);
    setSessionError('');
    return result.user;
  }

  async function register(details) {
    const result = await registerRequest(details);
    storeAuthToken(result.token);
    setUser(result.user);
    setSessionError('');
    return result.user;
  }

  function logout() {
    clearAuthToken();
    setUser(null);
    setSessionError('');
  }

  const value = {
    user,
    role: user?.role || null,
    isAuthenticated: Boolean(user),
    isLoading,
    sessionError,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
