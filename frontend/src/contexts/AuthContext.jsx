import React, { createContext, useContext, useState, useEffect } from "react";

const API = process.env.VITE_API_URL || "http://localhost:5000";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("tm_token"));

  useEffect(() => {
    if (token) {
      // decode minimal info from token payload if needed — for now we call backend when needed
      localStorage.setItem("tm_token", token);
    } else {
      localStorage.removeItem("tm_token");
    }
  }, [token]);

  const signup = async (data) => {
    const res = await fetch(`${API}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  };

  const login = async ({ email, password }) => {
    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const body = await res.json();
    if (res.ok && body.token) {
      setToken(body.token);
      setUser(body.user);
      return { ok: true };
    }
    return { ok: false, error: body.message || body.error };
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const authFetch = (path, opts = {}) => {
    const headers = opts.headers || {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return fetch(`${API}${path}`, { ...opts, headers });
  };

  return (
    <AuthContext.Provider value={{ user, token, signup, login, logout, authFetch, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
