import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  verifyEmailToken
} from "../api/authApi.js";
import { TOKEN_KEY } from "../api/http.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [initializing, setInitializing] = useState(Boolean(token));

  function applySession(nextToken, nextUser) {
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }

  async function login(credentials) {
    const data = await loginUser(credentials);
    applySession(data.token, data.user);
    return data;
  }

  async function verifyEmail(tokenValue) {
    const data = await verifyEmailToken(tokenValue);
    applySession(data.token, data.user);
    return data;
  }

  function completeSession(nextToken, nextUser) {
    applySession(nextToken, nextUser);
  }

  async function logout() {
    try {
      if (token) {
        await logoutUser();
      }
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
    }
  }

  function updateCurrentUser(nextUser) {
    setUser(nextUser);
  }

  useEffect(() => {
    let active = true;

    async function loadUser() {
      if (!token) {
        setInitializing(false);
        return;
      }

      try {
        const data = await fetchCurrentUser();
        if (active) {
          setUser(data.user);
        }
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setInitializing(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      initializing,
      isAuthenticated: Boolean(user && token),
      login,
      logout,
      verifyEmail,
      completeSession,
      updateCurrentUser
    }),
    [initializing, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
