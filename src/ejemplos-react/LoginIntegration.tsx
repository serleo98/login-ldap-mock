import { useState, useEffect } from 'react';

export const LoginIntegration = () => {
  const [token, setToken] = useState<string | null>(null);
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    const tokenGuardado = localStorage.getItem('authToken');
    if (tokenGuardado) {
      setToken(tokenGuardado);
      decodificarToken(tokenGuardado);
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'LOGIN_SUCCESS') {
        const jwt = event.data.token;
        setToken(jwt);
        localStorage.setItem('authToken', jwt);
        decodificarToken(jwt);
        console.log('Token JWT recibido:', jwt);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const decodificarToken = (jwt: string) => {
    try {
      const payload = JSON.parse(atob(jwt.split('.')[1]));
      setUserData(payload);
      console.log('Datos del usuario:', payload);
    } catch (error) {
      console.error('Error al decodificar token:', error);
    }
  };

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
    setUserData(null);
    localStorage.removeItem('authToken');
  };

  const llamarAPI = async () => {
    if (!token) return;

    try {
      const response = await fetch('https://tu-api.com/endpoint', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Respuesta de la API:', data);
      }
    } catch (error) {
      console.error('Error en la llamada API:', error);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Integración Login LDAP Mock</h1>
      
      {!token ? (
        <div>
          <p>No hay sesión iniciada</p>
          <button 
            onClick={abrirLogin}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              backgroundColor: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Iniciar Sesión
          </button>
        </div>
      ) : (
        <div>
          <div style={{
            background: '#f0f4f8',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            <h3>Sesión Activa</h3>
            {userData && (
              <div>
                <p><strong>Usuario:</strong> {userData.sub}</p>
                <p><strong>Email:</strong> {userData.email}</p>
                <p><strong>Roles:</strong> {userData.roles.join(', ')}</p>
                <p><strong>Expira:</strong> {new Date(userData.exp * 1000).toLocaleString()}</p>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              onClick={llamarAPI}
              style={{
                padding: '12px 24px',
                fontSize: '16px',
                backgroundColor: '#48bb78',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Llamar API
            </button>
            
            <button 
              onClick={cerrarSesion}
              style={{
                padding: '12px 24px',
                fontSize: '16px',
                backgroundColor: '#f56565',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Cerrar Sesión
            </button>
          </div>

          <div style={{
            marginTop: '20px',
            padding: '15px',
            background: '#edf2f7',
            borderRadius: '6px',
            fontSize: '12px',
            wordBreak: 'break-all',
            fontFamily: 'monospace'
          }}>
            <strong>Token JWT:</strong>
            <div style={{ marginTop: '10px' }}>{token}</div>
          </div>
        </div>
      )}
    </div>
  );
};

