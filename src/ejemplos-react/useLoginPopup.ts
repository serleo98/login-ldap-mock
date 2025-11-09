import { useEffect, useCallback, useState } from 'react';

interface LoginPopupResult {
  token: string | null;
  isLoading: boolean;
  error: string | null;
  openLoginPopup: () => void;
  clearToken: () => void;
  userData: any;
}

export const useLoginPopup = (loginUrl: string = 'http://localhost:5173'): LoginPopupResult => {
  const [token, setToken] = useState<string | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const decodificarToken = useCallback((jwt: string) => {
    try {
      const payload = JSON.parse(atob(jwt.split('.')[1]));
      setUserData(payload);
      return payload;
    } catch (error) {
      console.error('Error al decodificar token:', error);
      setError('Error al decodificar el token');
      return null;
    }
  }, []);

  const handleMessage = useCallback((event: MessageEvent) => {
    if (event.data.type === 'LOGIN_SUCCESS') {
      const receivedToken = event.data.token;
      setToken(receivedToken);
      setIsLoading(false);
      setError(null);
      
      localStorage.setItem('authToken', receivedToken);
      decodificarToken(receivedToken);
      
      console.log('Token JWT recibido:', receivedToken);
    }
  }, [decodificarToken]);

  useEffect(() => {
    const tokenGuardado = localStorage.getItem('authToken');
    if (tokenGuardado) {
      setToken(tokenGuardado);
      decodificarToken(tokenGuardado);
    }

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [handleMessage, decodificarToken]);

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
      return;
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
    setUserData(null);
    localStorage.removeItem('authToken');
  }, []);

  return {
    token,
    userData,
    isLoading,
    error,
    openLoginPopup,
    clearToken,
  };
};

