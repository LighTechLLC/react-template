import type { Dispatch, FC, JSX, SetStateAction } from "react";
import { createContext, use, useState } from "react";
import { storage } from "@/lib/storage";

interface IAuthContext {
  isAuth: boolean;
  setIsAuth: Dispatch<SetStateAction<boolean>>;
}

const AuthContext = createContext<IAuthContext>({
  isAuth: false,
  setIsAuth: (_) => {},
});

interface AuthProviderProps {
  children: JSX.Element | JSX.Element[];
}

enum TOKENS_KEYS {
  ACCESS = "ACCESS_TOKEN",
  REFRESH = "REFRESH_TOKEN",
}

const setAccessToken = (token: string) =>
  storage.set(TOKENS_KEYS.ACCESS, token);
const setRefreshToken = (token: string) =>
  storage.set(TOKENS_KEYS.REFRESH, token);

const deleteAccessToken = () => storage.delete(TOKENS_KEYS.ACCESS);
const deleteRefreshToken = () => storage.delete(TOKENS_KEYS.REFRESH);

export const getAccessToken = () => storage.get<string>(TOKENS_KEYS.ACCESS);
export const getRefreshToken = () => storage.get<string>(TOKENS_KEYS.REFRESH);

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [isAuth, setIsAuth] = useState(false);

  return (
    <AuthContext
      value={{
        isAuth,
        setIsAuth,
      }}
    >
      {children}
    </AuthContext>
  );
};

export const refreshAccessToken = async () => {
  try {
    const access_token = "";

    return access_token as string;
  } catch (e) {
    deleteAccessToken();
    deleteRefreshToken();
    console.log(e);
    throw e;
  }
};

export const useAuth = () => {
  const ctx = use(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }

  const { isAuth, setIsAuth } = ctx;

  const me = async () => {
    try {
      const token = getAccessToken();

      if (!token) return false;

      // TODO: add fetch /me

      setIsAuth(true);

      return true;
    } catch (e) {
      console.error(e);

      setIsAuth(false);

      return false;
    }
  };

  const signin = async (data: unknown) => {
    try {
      // TODO: add create token fetch

      const access_token = "";
      const refresh_token = "";

      setAccessToken(access_token ?? "");
      setRefreshToken(refresh_token ?? "");

      setIsAuth(true);

      // TODO: add return response data
      return data;
    } catch (e) {
      deleteAccessToken();
      deleteRefreshToken();

      throw e;
    }
  };

  const signup = async () => {};

  return {
    isAuth,
    me,
    signin,
    signup,
  };
};
