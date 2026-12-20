import { createContext, useState } from 'react';
import { ROLES } from '../utils/constants.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // STAGE 1 ONLY: replace with real auth in Stage 2
  const login = (previewRole) => {
    setUser({
      id: `preview-${previewRole}`,
      name: previewRole === ROLES.STUDENT ? 'Preview Student' : 'Preview Vendor',
      role: previewRole,
    });
  };

  const logout = () => setUser(null);

  const value = {
    user,
    role: user?.role || null,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
