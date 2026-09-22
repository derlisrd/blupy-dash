import { useState, useCallback, useEffect, ReactNode } from "react";
import { LoginResults } from "@/services/dto/auth/login";
import API from "@/services";
import AuthContext from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isTokenExpired, getTokenExpiryMs } from "@/utils/jwt";

// Constantes
const AUTH_STORAGE_KEY = "userData";


const storage = {
  get: (key: string): LoginResults | null => {
    try {
      const data = window.sessionStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  set: (key: string, value: LoginResults): void => {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error guardando en sessionStorage:", error);
    }
  },
  remove: (key: string): void => {
    window.sessionStorage.removeItem(key);
  }
};


const AuthProvider = ({ children }: { children: ReactNode }) => {

  const useQueryCliente = useQueryClient();
  const [isAuth, setIsAuth] = useState(false);
  const [userData, setUserData] = useState<LoginResults | null>(null);
  const updateUserData = (data: LoginResults) => {
    setUserData(data);
    storage.set(AUTH_STORAGE_KEY, data);
  };

  // Función para iniciar sesión
  const iniciarSesion = useCallback(
    (data: LoginResults | null, mantener?: boolean) => {
      if (data !== null) {
        setIsAuth(true);
        setUserData(data);
        if (mantener) window.sessionStorage.setItem("userData", JSON.stringify(data));
      }
    }, []);


  const cerrarSesion = useCallback(() => {
    setIsAuth(false);
    setUserData(null);
    storage.remove(AUTH_STORAGE_KEY);
    useQueryCliente.clear();
  }, [useQueryCliente]);

  // Cierre reactivo: cualquier respuesta 401 de la API (token expirado/inválido)
  // dispara este evento desde el interceptor de axios en services/base.ts
  useEffect(() => {
    const onUnauthorized = () => {
      cerrarSesion();
    };
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, [cerrarSesion]);

  // Cierre proactivo: si el token es JWT con claim `exp`, programar
  // el logout exactamente cuando expire, sin esperar al próximo /check.
  useEffect(() => {
    const token = userData?.token;
    if (!token) return;
    const expiryMs = getTokenExpiryMs(token);
    if (expiryMs == null) return;
    const delay = expiryMs - Date.now();
    if (delay <= 0) {
      cerrarSesion();
      return;
    }
    const timer = setTimeout(() => {
      cerrarSesion();
    }, delay);
    return () => clearTimeout(timer);
  }, [userData?.token, cerrarSesion]);

  const { isLoading } = useQuery({
    queryKey: ["checkAuth"],
    queryFn: async () => {
      const localData = storage.get(AUTH_STORAGE_KEY);
      if (!localData?.tokenWithBearer || !localData?.token) {
        return null;
      }
      // 1. Chequeo local: si el JWT ya expiró, cerrar sesión sin llamar al backend
      if (isTokenExpired(localData.token)) {
        cerrarSesion();
        return null;
      }
      try {
        const res = await API.auth.check(localData.token);
        if (!res) {
          cerrarSesion();
          return null;
        }
        setIsAuth(true);
        setUserData(localData);
        return res;
      } catch (error) {
        // 2. Chequeo remoto: 401 = sesión vencida / token expirado o inválido
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 401) {
          cerrarSesion();
          return null;
        }
        throw error;
      }
    },
    retry: 1,
    staleTime: 30 * 60000,
    refetchOnWindowFocus: true,
    refetchInterval: 30 * 60000,
  });



  const values = {
    isAuth,
    userData,
    iniciarSesion,
    cerrarSesion,
    loading: isLoading,
    updateUserData,
  };

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
