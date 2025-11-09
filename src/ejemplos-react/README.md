# Ejemplos para Aplicación React

Esta carpeta contiene ejemplos listos para usar en tu aplicación React + Vite.

## Archivos disponibles

### 1. `useLoginPopup.ts` (RECOMENDADO)
Hook personalizado que maneja toda la lógica del popup de login.

**Características:**
- Abre el popup de login
- Escucha el mensaje con el JWT
- Guarda el token en localStorage
- Decodifica automáticamente los datos del usuario
- Maneja estados de loading y errores

### 2. `EjemploConHook.tsx`
Componente completo que usa el hook `useLoginPopup`.

### 3. `LoginIntegration.tsx`
Componente independiente sin dependencias externas.

## Cómo usar en tu aplicación

### Opción 1: Hook (Recomendado)

1. Copia `useLoginPopup.ts` a `src/hooks/` en tu aplicación
2. Usa el hook en cualquier componente:

```tsx
import { useLoginPopup } from './hooks/useLoginPopup';

export const MiApp = () => {
  const { token, userData, openLoginPopup, clearToken, isLoading } = useLoginPopup();

  return (
    <div>
      {!token ? (
        <button onClick={openLoginPopup} disabled={isLoading}>
          {isLoading ? 'Cargando...' : 'Iniciar Sesión'}
        </button>
      ) : (
        <div>
          <p>Bienvenido {userData?.sub}</p>
          <p>Email: {userData?.email}</p>
          <p>Roles: {userData?.roles.join(', ')}</p>
          <button onClick={clearToken}>Cerrar Sesión</button>
        </div>
      )}
    </div>
  );
};
```

### Opción 2: Componente completo

Copia `LoginIntegration.tsx` directamente a tu aplicación y úsalo:

```tsx
import { LoginIntegration } from './components/LoginIntegration';

function App() {
  return <LoginIntegration />;
}
```

## Usar el token en llamadas API

```tsx
const { token } = useLoginPopup();

const llamarAPI = async () => {
  if (!token) return;

  const response = await fetch('https://tu-backend.com/api/endpoint', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();
  return data;
};
```

## Configurar URL del login

Por defecto usa `http://localhost:5173`, pero puedes cambiarlo:

```tsx
const { token, openLoginPopup } = useLoginPopup('http://localhost:3000');
```

## Persistencia del token

El token se guarda automáticamente en `localStorage` con la clave `authToken`.

Para recuperarlo al recargar la página:

```tsx
const tokenGuardado = localStorage.getItem('authToken');
```

El hook `useLoginPopup` ya hace esto automáticamente.

## Estructura del token decodificado

```typescript
{
  sub: string;           // Usuario
  email: string;         // Email
  roles: string[];       // Roles del usuario
  exp: number;           // Timestamp de expiración
  iat: number;           // Timestamp de emisión
  jti: string;           // ID único del token
  aud: string;           // Audiencia
  iss: string;           // Emisor
}
```

