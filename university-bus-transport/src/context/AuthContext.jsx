import { createContext, useContext, useState } from 'react';
import { load, save, remove } from '../utils/storage.js';

// Frontend-only demo login (NOT real security). Replace with backend auth (JWT) later.
const KEY = 'ubtms.auth';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => load(KEY, null));

  const login = (username, password) => {
    if (username.trim().toLowerCase() === 'admin' && password === 'admin123') {
      const u = { name: 'Admin', role: 'Transport Officer' };
      save(KEY, u);
      setUser(u);
      return true;
    }
    return false;
  };

  const logout = () => {
    remove(KEY);
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
