import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Spinner } from "@astryxdesign/core/Spinner";
import { getSession, onAuthChange, signOut } from "../lib/api/auth";

const AuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    getSession().then(setSession).catch(() => setSession(null));
    return onAuthChange(setSession);
  }, []);

  return (
    <AuthContext.Provider value={{ session, signOut }}>{children}</AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminAuth() {
  return useContext(AuthContext);
}

/** Renders children only for a signed-in admin; otherwise redirects to login. */
export function RequireAdmin({ children }) {
  const { session } = useAdminAuth();
  const location = useLocation();
  if (session === undefined) {
    return (
      <span className="flex min-h-dvh items-center justify-center">
        <Spinner size="xl" />
      </span>
    );
  }
  if (!session) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return children;
}
