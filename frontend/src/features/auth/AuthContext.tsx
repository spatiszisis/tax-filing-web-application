import { ApiError, apiRequest } from "@/lib/api";
import { tokens } from "@/lib/tokens";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface User {
  id: string;
  email: string;
  created_at: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface TokenPair {
  access_token: string;
  refresh_token: string;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Hydrate session on mount
  useEffect(() => {
    let cancelled = false;
    const access = tokens.getAccess();
    if (!access) {
      setLoading(false);
      return;
    }
    apiRequest<User>("/auth/me")
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => {
        tokens.clear();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const pair = await apiRequest<TokenPair>("/auth/login", {
      method: "POST",
      auth: false,
      body: { email, password },
    });
    tokens.set(pair.access_token, pair.refresh_token);
    const me = await apiRequest<User>("/auth/me");
    setUser(me);
  }, []);

  const register = useCallback(
    async (email: string, password: string) => {
      await apiRequest("/auth/register", {
        method: "POST",
        auth: false,
        body: { email, password },
      });
      await login(email, password);
    },
    [login],
  );

  const logout = useCallback(async () => {
    const refresh = tokens.getRefresh();
    try {
      if (refresh) {
        await apiRequest("/auth/logout", {
          method: "POST",
          body: { refresh_token: refresh },
        });
      }
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
    } finally {
      tokens.clear();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
