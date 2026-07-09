import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import type { User } from "../types";
import api from "../api/axios";

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setTokenAndUser: (token: string, user: User) => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      const savedToken = sessionStorage.getItem("accessToken");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const meRes = await api.get("/auth/me", {
          headers: { Authorization: `Bearer ${savedToken}` },
        });
        setAccessToken(savedToken);
        setUser(meRes.data.user);
      } catch {
        try {
          const refreshRes = await axios.post(
            "http://localhost:3000/api/auth/refresh",
            {},
            { withCredentials: true },
          );
          const newToken = refreshRes.data.accessToken;
          sessionStorage.setItem("accessToken", newToken);
          setAccessToken(newToken);

          const meRes = await api.get("/auth/me", {
            headers: { Authorization: `Bearer ${newToken}` },
          });
          setUser(meRes.data.user);
        } catch {
          sessionStorage.removeItem("accessToken");
          setUser(null);
          setAccessToken(null);
        }
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, []);

  async function login(email: string, password: string) {
    const res = await api.post("/auth/login", { email, password });
    setAccessToken(res.data.accessToken);
    sessionStorage.setItem("accessToken", res.data.accessToken);
    setUser(res.data.user);
  }

  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore
    }
    setUser(null);
    setAccessToken(null);
    sessionStorage.removeItem("accessToken");
  }

  function setTokenAndUser(token: string, user: User) {
    setAccessToken(token);
    setUser(user);
    sessionStorage.setItem("accessToken", token);
  }

  if (loading && sessionStorage.getItem("accessToken")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        login,
        logout,
        setTokenAndUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
