# Integración en Aplicación React + Vite

## Opción 1: Hook personalizado (Recomendado)

### 1. Crear el hook `useLoginPopup.ts`

```typescript
import { useEffect, useCallback, useState } from 'react';

interface LoginPopupResult {
  token: string | null;
  isLoading: boolean;
  error: string | null;
  openLoginPopup: () => void;
  clearToken: () => void;
}

export const useLoginPopup = (loginUrl: string = 'http://localhost:5173'): LoginPopupResult => {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMessage = useCallback((event: MessageEvent) => {
    if (event.data.type === 'LOGIN_SUCCESS') {
      const receivedToken = event.data.token;
      setToken(receivedToken);
      setIsLoading(false);
      setError(null);
      
      localStorage.setItem('authToken', receivedToken);
      
      console.log('Token JWT recibido:', receivedToken);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [handleMessage]);

  const openLoginPopup = useCallback(() => {
    setIsLoading(true);
    setError(null);
    
    const width = 500;
    const height = 700;
    const left = (window.screen.width / 2) - (width / 2);
    const top = (window.screen.height / 2) - (height / 2);

    const popup = window.open(
      loginUrl,
      'Login',
      `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
    );

    if (!popup) {
      setError('No se pudo abrir la ventana de login. Verifica el bloqueador de popups.');
      setIsLoading(false);
    }

    const checkPopupClosed = setInterval(() => {
      if (popup && popup.closed) {
        clearInterval(checkPopupClosed);
        if (!token) {
          setIsLoading(false);
        }
      }
    }, 500);
  }, [loginUrl, token]);

  const clearToken = useCallback(() => {
    setToken(null);
    localStorage.removeItem('authToken');
  }, []);

  return {
    token,
    isLoading,
    error,
    openLoginPopup,
    clearToken,
  };
};
```

### 2. Usar el hook en tu componente

```typescript
import { useLoginPopup } from './hooks/useLoginPopup';

export const MiComponente = () => {
  const { token, isLoading, error, openLoginPopup, clearToken } = useLoginPopup();

  const handleApiCall = async () => {
    if (!token) return;

    const response = await fetch('https://tu-api.com/endpoint', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    const data = await response.json();
    console.log(data);
  };

  return (
    <div>
      <h1>Mi Aplicación</h1>
      
      {!token ? (
        <button onClick={openLoginPopup} disabled={isLoading}>
          {isLoading ? 'Esperando login...' : 'Iniciar Sesión'}
        </button>
      ) : (
        <div>
          <p>Sesión iniciada correctamente</p>
          <button onClick={handleApiCall}>Llamar API</button>
          <button onClick={clearToken}>Cerrar Sesión</button>
        </div>
      )}

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
};
```

## Opción 2: Componente independiente

```typescript
import { useState, useEffect } from 'react';

export const LoginButton = () => {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const tokenGuardado = localStorage.getItem('authToken');
    if (tokenGuardado) {
      setToken(tokenGuardado);
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'LOGIN_SUCCESS') {
        const jwt = event.data.token;
        setToken(jwt);
        localStorage.setItem('authToken', jwt);
        console.log('Token recibido:', jwt);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const abrirLogin = () => {
    const width = 500;
    const height = 700;
    const left = (window.screen.width / 2) - (width / 2);
    const top = (window.screen.height / 2) - (height / 2);

    window.open(
      'http://localhost:5173',
      'Login',
      `width=${width},height=${height},left=${left},top=${top}`
    );
  };

  const cerrarSesion = () => {
    setToken(null);
    localStorage.removeItem('authToken');
  };

  return (
    <div>
      {!token ? (
        <button onClick={abrirLogin}>Iniciar Sesión</button>
      ) : (
        <button onClick={cerrarSesion}>Cerrar Sesión</button>
      )}
    </div>
  );
};
```

## Opción 3: Context API para toda la aplicación

### 1. Crear el contexto `AuthContext.tsx`

```typescript
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  token: string | null;
  openLogin: () => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    if (savedToken) {
      setToken(savedToken);
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'LOGIN_SUCCESS') {
        const jwt = event.data.token;
        setToken(jwt);
        localStorage.setItem('authToken', jwt);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const openLogin = () => {
    const width = 500;
    const height = 700;
    const left = (window.screen.width / 2) - (width / 2);
    const top = (window.screen.height / 2) - (height / 2);

    window.open(
      'http://localhost:5173',
      'Login',
      `width=${width},height=${height},left=${left},top=${top}`
    );
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem('authToken');
  };

  return (
    <AuthContext.Provider 
      value={{ 
        token, 
        openLogin, 
        logout, 
        isAuthenticated: !!token 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};
```

### 2. Envolver tu App con el Provider

```typescript
import { AuthProvider } from './context/AuthContext';
import { MiComponente } from './components/MiComponente';

function App() {
  return (
    <AuthProvider>
      <MiComponente />
    </AuthProvider>
  );
}

export default App;
```

### 3. Usar en cualquier componente

```typescript
import { useAuth } from './context/AuthContext';

export const MiComponente = () => {
  const { token, openLogin, logout, isAuthenticated } = useAuth();

  return (
    <div>
      {isAuthenticated ? (
        <>
          <p>Token: {token}</p>
          <button onClick={logout}>Cerrar Sesión</button>
        </>
      ) : (
        <button onClick={openLogin}>Iniciar Sesión</button>
      )}
    </div>
  );
};
```

## Hacer llamadas API con el token

```typescript
const llamarAPI = async () => {
  const token = localStorage.getItem('authToken');
  
  const response = await fetch('https://tu-api.com/endpoint', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (response.ok) {
    const data = await response.json();
    return data;
  } else {
    throw new Error('Error en la petición');
  }
};
```

## Interceptor con Axios (Opcional)

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://tu-api.com',
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
```

