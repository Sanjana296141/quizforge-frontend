import {
  createContext,
  useContext,
  useState,
} from "react";

import { storage } from "../utils/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(
    storage.getToken()
  );

  const [user, setUserState] = useState(
    storage.getUser()
  );

  const loginUser = (loginToken, userData) => {
    storage.setToken(loginToken);
    storage.setUser(userData);

    setTokenState(loginToken);
    setUserState(userData);
  };

  const logoutUser = () => {
    storage.clear();

    setTokenState(null);
    setUserState(null);
  };

  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated,
        loginUser,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}