import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import type { AuthUser } from "../types/auth";
import { auth, firebaseConfigured, PREVIEW_USER_ID } from "../lib/firebase";

interface AuthContextValue {
  user: AuthUser | null;
  ready: boolean;
  previewAvailable: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<void>;
  signOut: () => Promise<void>;
  enterPreview: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PREVIEW_USER: AuthUser = {
  uid: PREVIEW_USER_ID,
  email: "",
  name: "Local preview",
};

const MISSING_FIREBASE =
  "Firebase is not configured. Continue in local preview, or add the VITE_FIREBASE_* keys to .env.";

function toAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email ?? "",
    name: user.displayName?.trim() || user.email?.split("@")[0] || "User",
  };
}

function mapAuthError(error: unknown): string {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string"
      ? (error as { code: string }).code
      : "";

  switch (code) {
    case "auth/email-already-in-use":
      return "That email already has an account. Sign in instead.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";
    case "auth/too-many-requests":
      return "Too many attempts. Try again in a few minutes.";
    case "auth/network-request-failed":
      return "Network error. Check your connection.";
    default:
      return error instanceof Error ? error.message : "Could not continue.";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [previewOn, setPreviewOn] = useState(false);

  useEffect(() => {
    if (!firebaseConfigured || !auth) {
      setUser(previewOn ? PREVIEW_USER : null);
      setReady(true);
      return;
    }

    const unsub = onAuthStateChanged(auth, (next) => {
      setUser(next ? toAuthUser(next) : null);
      setReady(true);
    });
    return unsub;
  }, [previewOn]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!auth) throw new Error(MISSING_FIREBASE);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      throw new Error(mapAuthError(error));
    }
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      if (!auth) throw new Error(MISSING_FIREBASE);
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        const name = displayName.trim() || email.split("@")[0] || "User";
        await updateProfile(cred.user, { displayName: name });
      } catch (error) {
        throw new Error(mapAuthError(error));
      }
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (!firebaseConfigured || !auth) {
      setPreviewOn(false);
      setUser(null);
      return;
    }
    await firebaseSignOut(auth);
  }, []);

  const enterPreview = useCallback(() => {
    setPreviewOn(true);
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      previewAvailable: !firebaseConfigured,
      signIn,
      signUp,
      signOut,
      enterPreview,
    }),
    [user, ready, signIn, signUp, signOut, enterPreview],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
