import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api, ApiError } from "./services/api";
import type { User } from "./services/api";
interface AuthState {
  user: User | null;
  loading: boolean;
  error: string;
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  retry(): void;
}
const AuthContext = createContext<AuthState | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api<User>("/auth/me")
      .then((value) => {
        if (active) setUser(value);
      })
      .catch((reason) => {
        if (active && !(reason instanceof ApiError && reason.status === 401))
          setError("Não foi possível verificar a sessão.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    const expired = () => setUser(null);
    window.addEventListener("session-expired", expired);
    return () => {
      active = false;
      window.removeEventListener("session-expired", expired);
    };
  }, [attempt]);
  const login = async (email: string, password: string) => {
    setUser(
      await api<User>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    );
  };
  const logout = async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch (reason) {
      if (!(reason instanceof ApiError && reason.status === 401)) throw reason;
    }
    setUser(null);
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        logout,
        retry: () => setAttempt((value) => value + 1),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("Contexto de autenticação ausente.");
  return auth;
}
