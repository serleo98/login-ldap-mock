import { useLoginPopup } from './useLoginPopup';

export const EjemploConHook = () => {
  const { 
    token, 
    userData, 
    isLoading, 
    error, 
    openLoginPopup, 
    clearToken 
  } = useLoginPopup();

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
      <h1>Ejemplo con Hook useLoginPopup</h1>
      
      {!token ? (
        <div>
          <p>No hay sesión iniciada</p>
          <button 
            onClick={openLoginPopup} 
            disabled={isLoading}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              backgroundColor: isLoading ? '#ccc' : '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? 'Esperando login...' : 'Iniciar Sesión'}
          </button>
          
          {error && (
            <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>
          )}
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
              onClick={clearToken}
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
        </div>
      )}
    </div>
  );
};

