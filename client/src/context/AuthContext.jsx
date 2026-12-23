import { createContext, useContext, useEffect, useState } from 'react';
import { fetchCurrentUser, loginUser, registerUser, updateCurrentUser } from '../api/auth.js';
import { setSessionExpiredHandler } from '../api/client.js';
import { clearToken, getToken, saveToken } from '../api/tokenStorage.js';

const AuthContext = createContext(null);
const GUEST = { status: 'guest', user: null, error: null };

// status is 'loading', 'guest', 'authenticated' or 'error'
export function AuthProvider({ children }) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(() =>
    getToken() ? { status: 'loading', user: null, error: null } : GUEST,
  );

  function logout() {
    clearToken();
    setState(GUEST);
  }

  // Restore the session after a page refresh.
  useEffect(() => {
    setSessionExpiredHandler(logout);
    if (!getToken()) return undefined;

    const controller = new AbortController();
    fetchCurrentUser(controller.signal)
      .then((user) => setState({ status: 'authenticated', user, error: null }))
      .catch((error) => {
        // A 401 has already logged out. Keep the token for any other failure.
        if (controller.signal.aborted || error.response?.status === 401) return;
        setState({ status: 'error', user: null, error: error.message });
      });

    return () => controller.abort();
  }, [attempt]);

  function startSession({ token, user }) {
    saveToken(token);
    setState({ status: 'authenticated', user, error: null });
  }

  const value = {
    ...state,
    login: async (credentials) => startSession(await loginUser(credentials)),
    register: async (details) => startSession(await registerUser(details)),
    rename: async (name) => {
      const user = await updateCurrentUser({ name });
      setState((current) => ({ ...current, user }));
    },
    logout,
    retry: () => {
      setState({ status: 'loading', user: null, error: null });
      setAttempt((current) => current + 1);
    },
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  return useContext(AuthContext);
}
