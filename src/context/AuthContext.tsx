import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useData } from "./DataContext";
import type { BrandRecord, UserRecord } from "../db/types";
import { newId } from "../lib/ids";

const SESSION_KEY = "billboard.session.v1";

export interface SignupInput {
  businessName: string;
  ownerName: string;
  email: string;
  password: string;
  contactNumber: string;
  address: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  registrationNumber?: string;
}

interface AuthValue {
  userId: string | null;
  user: UserRecord | null;
  brand: BrandRecord | null;
  isAuthed: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  signup: (input: SignupInput) => { ok: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { users, brands, addAccount } = useData();
  const [userId, setUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (userId) localStorage.setItem(SESSION_KEY, userId);
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, [userId]);

  const user = useMemo(
    () => users.find((u) => u.id === userId) ?? null,
    [users, userId]
  );
  const brand = useMemo(
    () => (user ? brands.find((b) => b.id === user.brandId) ?? null : null),
    [brands, user]
  );

  const login = useCallback(
    (email: string, password: string) => {
      const found = users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!found) return { ok: false, error: "No account found for that email." };
      if (found.password !== password)
        return { ok: false, error: "Incorrect password." };
      setUserId(found.id);
      return { ok: true };
    },
    [users]
  );

  const signup = useCallback(
    (input: SignupInput) => {
      const exists = users.some(
        (u) => u.email.toLowerCase() === input.email.trim().toLowerCase()
      );
      if (exists)
        return { ok: false, error: "An account with that email already exists." };

      const brandId = newId("brand");
      const uid = newId("user");
      const createdAt = new Date().toISOString();

      const newUser: UserRecord = {
        id: uid,
        brandId,
        email: input.email.trim(),
        password: input.password,
        role: "advertiser",
        createdAt,
      };
      const newBrand: BrandRecord = {
        id: brandId,
        userId: uid,
        businessName: input.businessName.trim(),
        ownerName: input.ownerName.trim(),
        email: input.email.trim(),
        contactNumber: input.contactNumber.trim(),
        address: input.address.trim(),
        website: input.website?.trim() ?? "",
        facebook: input.facebook?.trim() ?? "",
        instagram: input.instagram?.trim() ?? "",
        registrationNumber: input.registrationNumber?.trim() ?? "",
        verificationStatus: "pending",
        logo: `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(
          input.businessName || uid
        )}&backgroundType=gradientLinear`,
        createdAt,
      };

      addAccount(newUser, newBrand);
      setUserId(uid);
      return { ok: true };
    },
    [users, addAccount]
  );

  const logout = useCallback(() => setUserId(null), []);

  const value = useMemo<AuthValue>(
    () => ({
      userId,
      user,
      brand,
      isAuthed: Boolean(user),
      login,
      signup,
      logout,
    }),
    [userId, user, brand, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
