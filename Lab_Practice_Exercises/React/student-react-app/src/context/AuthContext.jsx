import { createContext, useContext, useState } from 'react';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('lab_user')); } catch { return null; }
  });
  const login = (name, email) => {
    const u = { name: name || 'Abhiraj Kumar', email: email || 'student@example.com', role: 'STUDENT' };
    setUser(u); localStorage.setItem('lab_user', JSON.stringify(u));
  };
  const logout = () => { setUser(null); localStorage.removeItem('lab_user'); };
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
