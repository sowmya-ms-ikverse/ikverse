import { useAuth0 } from "@auth0/auth0-react";
import { AuthAPI, Token } from "@/lib/api";
import { detectContextFromUrl, UserContext } from "@/lib/context";
import { useState, useEffect } from "react";

export function useAuth() {
  const {
    loginWithRedirect,
    logout,
    getAccessTokenSilently,
    user: auth0User,
    isAuthenticated: auth0IsAuthenticated,
    isLoading: auth0IsLoading,
    error,
  } = useAuth0();

  const [localToken, setLocalToken] = useState<string | null>(Token.get());
  const [localUser, setLocalUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("ik_user");
    if (storedUser) {
      try {
        setLocalUser(JSON.parse(storedUser));
      } catch {
        setLocalUser(null);
      }
    }

    // Listen for storage changes (for multiple tabs or manual updates)
    const handleStorageChange = () => {
      setLocalToken(Token.get());
      const updatedUser = localStorage.getItem("ik_user");
      if (updatedUser) {
        try {
          setLocalUser(JSON.parse(updatedUser));
        } catch {
          setLocalUser(null);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    const syncAuth0Token = async () => {
      if (!auth0IsAuthenticated) return;
      try {
        const token = await getAccessTokenSilently();
        if (token) {
          Token.save(token);
          setLocalToken(token);
        }
      } catch (err) {
        console.error("useAuth: failed to sync Auth0 token to local storage", err);
      }
    };

    syncAuth0Token();
  }, [auth0IsAuthenticated, getAccessTokenSilently]);

  const isAuthenticated = auth0IsAuthenticated || !!localToken;
  const isLoading = auth0IsLoading;
  const user = auth0User || localUser;

  const signIn = async (email?: string) => {
    // Store current context before redirecting to Auth0
    const context = detectContextFromUrl(window.location.href) as UserContext;
    if (context !== 'freelance') {
      localStorage.setItem('auth_context', context);
    }

    await loginWithRedirect({
      authorizationParams: {
        screen_hint: 'signup',
        login_hint: email,
      },
    });
  };

  const signInWithProvider = async (connection: string, role?: string) => {
    try {
      // Store current context before redirecting to Auth0
      const context = detectContextFromUrl(window.location.href) as UserContext;
      if (context !== 'freelance') {
        localStorage.setItem('auth_context', context);
      }

      const authorizationParams: any = {
        connection,
        prompt: 'select_account',
      };
      if (role) {
        authorizationParams.ik_role = role;
      }

      await loginWithRedirect({ authorizationParams });
    } catch (err) {
      console.error(`useAuth: signInWithProvider (${connection}) error:`, err);
      throw err;
    }
  };

  const signOut = async (): Promise<void> => {
    Token.clear();
    localStorage.removeItem("ik_user");
    localStorage.removeItem("auth_context");
    setLocalToken(null);
    setLocalUser(null);

    // Only call Auth0 logout if we were logged in via Auth0
    if (auth0IsAuthenticated) {
      await logout({
        logoutParams: {
          returnTo: window.location.origin
        }
      });
    } else {
      window.location.href = window.location.origin;
    }
  };

  const getToken = async () => {
    // If we have a local token, return it
    const stored = Token.get();
    if (stored) return stored;

    try {
      const token = await getAccessTokenSilently();
      if (token) {
        Token.save(token);
        setLocalToken(token);
      }
      return token;
    } catch (err) {
      console.error("Error getting token:", err);
      return null;
    }
  };

  return {
    signIn,
    signInWithProvider,
    signOut,
    getToken,
    loginWithRedirect,
    user,
    isAuthenticated,
    isLoading,
    error,
  };
}
