import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BRAND_CONFIG, FALLBACK_SERVICE_CATALOG, getGasApiUrl } from '@/config/constants';
import {
  callGasApi,
  clearStoredSessionToken,
  getStoredSessionToken,
  setStoredSessionToken,
  setUnauthorizedHandler
} from '@/services/apiClient';
import {
  CustomerWorkspace,
  PublicBrandInfo,
  ServiceCatalogItem,
  UserClient
} from '@/types';

interface AuthLoginResult {
  token: string;
  expiresAt: string;
  user: UserClient;
}

export interface RegisterPayload {
  fullName: string;
  companyName: string;
  email: string;
  password: string;
  phone?: string;
  primaryState: string;
  gstin?: string;
  pan?: string;
  udyamNo?: string;
  entityType?: string;
  annualTurnoverInr?: number;
  yearsInBusiness?: number;
  categories?: string[];
  keywords?: string[];
  referralCode?: string;
}

interface AuthContextValue {
  user: UserClient | null;
  workspace: CustomerWorkspace | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  backendConfigured: boolean;
  publicCatalog: ServiceCatalogItem[];
  brandInfo: PublicBrandInfo;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  login: (email: string, password: string, requireAdmin?: boolean) => Promise<UserClient>;
  register: (payload: RegisterPayload) => Promise<UserClient>;
  logout: () => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  refreshPublicCatalog: () => Promise<void>;
}

const DEFAULT_BRAND_INFO: PublicBrandInfo = {
  brandName: BRAND_CONFIG.name,
  supplierState: BRAND_CONFIG.defaultSupplierState,
  supportEmail: '',
  socialLinkedIn: '',
  socialTwitter: '',
  socialYouTube: '',
  socialWhatsApp: ''
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserClient | null>(null);
  const [workspace, setWorkspace] = useState<CustomerWorkspace | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [publicCatalog, setPublicCatalog] = useState<ServiceCatalogItem[]>(
    FALLBACK_SERVICE_CATALOG as ServiceCatalogItem[]
  );
  const [brandInfo, setBrandInfo] = useState<PublicBrandInfo>(DEFAULT_BRAND_INFO);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('tendersetu_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('tendersetu_theme', next);
      } catch {
        // Ignore storage error
      }
      if (next === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      return next;
    });
  }, []);

  const clearAuthLocal = useCallback(() => {
    clearStoredSessionToken();
    setUser(null);
    setWorkspace(null);
  }, []);

  const refreshPublicCatalog = useCallback(async () => {
    if (!getGasApiUrl()) return;
    try {
      const res = await callGasApi<{ catalog: ServiceCatalogItem[]; brandInfo: PublicBrandInfo }>(
        'public.catalog',
        {},
        ''
      );
      if (res.catalog && res.catalog.length > 0) {
        setPublicCatalog(res.catalog);
      }
      if (res.brandInfo) {
        setBrandInfo(res.brandInfo);
      }
    } catch {
      // Fallback catalog remains active if backend is unreachable
    }
  }, []);

  const refreshWorkspace = useCallback(async () => {
    const token = getStoredSessionToken();
    if (!token || !getGasApiUrl()) {
      clearAuthLocal();
      return;
    }
    const ws = await callGasApi<CustomerWorkspace>('auth.me', {}, token);
    setWorkspace(ws);
    setUser(ws.user);
  }, [clearAuthLocal]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearAuthLocal();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearAuthLocal]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        await refreshPublicCatalog();
        const token = getStoredSessionToken();
        if (token && getGasApiUrl()) {
          const ws = await callGasApi<CustomerWorkspace>('auth.me', {}, token);
          if (active) {
            setWorkspace(ws);
            setUser(ws.user);
          }
        }
      } catch {
        if (active) clearAuthLocal();
      } finally {
        if (active) setIsLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [refreshPublicCatalog, clearAuthLocal]);

  const login = useCallback(
    async (email: string, password: string, requireAdmin = false): Promise<UserClient> => {
      const res = await callGasApi<AuthLoginResult>(
        'auth.login',
        {
          email,
          password,
          requireAdmin,
          userAgentHint: navigator.userAgent.substring(0, 80)
        },
        ''
      );
      setStoredSessionToken(res.token);
      setUser(res.user);
      const ws = await callGasApi<CustomerWorkspace>('auth.me', {}, res.token);
      setWorkspace(ws);
      return res.user;
    },
    []
  );

  const register = useCallback(async (payload: RegisterPayload): Promise<UserClient> => {
    const res = await callGasApi<AuthLoginResult>(
      'auth.register',
      {
        ...payload,
        userAgentHint: navigator.userAgent.substring(0, 80)
      },
      ''
    );
    setStoredSessionToken(res.token);
    setUser(res.user);
    const ws = await callGasApi<CustomerWorkspace>('auth.me', {}, res.token);
    setWorkspace(ws);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    const token = getStoredSessionToken();
    try {
      if (token && getGasApiUrl()) {
        await callGasApi('auth.logout', {}, token);
      }
    } catch {
      // Proceed with local clear even if server call fails
    } finally {
      clearAuthLocal();
    }
  }, [clearAuthLocal]);

  return (
    <AuthContext.Provider
      value={{
        user,
        workspace,
        isLoading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        backendConfigured: Boolean(getGasApiUrl()),
        publicCatalog,
        brandInfo,
        theme,
        toggleTheme,
        login,
        register,
        logout,
        refreshWorkspace,
        refreshPublicCatalog
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
