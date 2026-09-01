import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../api";

export type Role = "learner" | "manager" | "admin";
export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  cohort: string | null;
  reporting_manager?: string;
};

type AuthCtx = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string, role: Role) => Promise<User>;
  signUp: (
    name: string,
    email: string,
    password: string,
    role: Role,
    cohort?: string
  ) => Promise<User>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ user: User }>("/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback(async (email: string, password: string, role: Role) => {
    const d = await api.post<{ user: User }>("/auth/signin", { email, password, role });
    setUser(d.user);
    return d.user;
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string, role: Role, cohort?: string) => {
      const d = await api.post<{ user: User }>("/auth/signup", { name, email, password, role, cohort });
      setUser(d.user);
      return d.user;
    },
    []
  );

  const signOut = useCallback(async () => {
    await api.post("/auth/signout");
    setUser(null);
  }, []);

  return <Ctx.Provider value={{ user, loading, signIn, signUp, signOut }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
