import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

type Role = "STUDENT" | "ADMIN";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  division: string | null;
  rollNumber: string | null;
  department?: string | null;
  semester?: number | null;
  interests?: string | null;
  skills?: string | null;
}

interface ProfileUpdateData {
  name?: string;
  division?: string;
  rollNumber?: string;
  department?: string | null;
  semester?: number | null;
  interests?: string | null;
  skills?: string | null;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  updateProfile: (data: ProfileUpdateData) => Promise<User>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("campusconnect_auth");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed.user);
      setToken(parsed.token);
    }
  }, []);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  const persist = (nextUser: User | null, nextToken: string | null) => {
    setUser(nextUser);
    setToken(nextToken);
    if (nextUser && nextToken) {
      localStorage.setItem("campusconnect_auth", JSON.stringify({ user: nextUser, token: nextToken }));
    } else {
      localStorage.removeItem("campusconnect_auth");
    }
  };

  const login = async (email: string, password: string) => {
    const res = await axios.post("/api/auth/login", { email, password });
    persist(res.data.user, res.data.token);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await axios.post("/api/auth/register", { name, email, password });
    persist(res.data.user, res.data.token);
  };

  const updateProfile = async (data: ProfileUpdateData) => {
    const res = await axios.put("/api/auth/profile", data);
    persist(res.data.user, token);
    return res.data.user as User;
  };

  const refreshProfile = async () => {
    if (!token) return;
    try {
      const res = await axios.get("/api/auth/profile");
      persist(res.data.user, token);
    } catch {
      // ignore - token may be stale
    }
  };

  const logout = () => {
    persist(null, null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        updateProfile,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};