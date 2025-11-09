# Login LDAP Mock

Sistema de autenticación genérico que genera JWT con roles personalizables. Puede ser utilizado desde otras aplicaciones mediante ventana popup.

## Características

- Login completamente simulado (sin backend)
- Generación de JWT en el frontend
- Integración mediante ventana popup con postMessage
- Selector múltiple de roles
- Cierre automático de ventana después del login

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm run dev
```

El frontend se ejecutará en `http://localhost:5173`

## Uso

### Opción 1: Uso directo

1. Acceder a `http://localhost:5173`
2. Completar los campos:
   - Usuario
   - Email
   - Seleccionar uno o más roles
3. Click en "Iniciar Sesión"

### Opción 2: Integración con otra aplicación (Popup)

1. Abrir el archivo de ejemplo en el navegador:
   - `http://localhost:5173/ejemplo.html`

2. O integrar en tu aplicación:

```javascript
function abrirLogin() {
    const width = 500;
    const height = 700;
    const left = (window.screen.width / 2) - (width / 2);
    const top = (window.screen.height / 2) - (height / 2);

    window.open(
        'http://localhost:5173',
        'Login',
        `width=${width},height=${height},left=${left},top=${top}`
    );
}

window.addEventListener('message', (event) => {
    if (event.data.type === 'LOGIN_SUCCESS') {
        const token = event.data.token;
        console.log('Token JWT recibido:', token);
    }
});
```

## JWT Generado

El token JWT contiene la siguiente estructura:

```json
{
  "sub": "usuario",
  "aud": "ldap.com",
  "iss": "auth_server",
  "exp": 1762470406,
  "nbf": 1762470106,
  "iat": 1762470106,
  "jti": "afc5646c-639b-4d2b-8138-b145800804e5",
  "roles": ["super_admin_write", "super_admin_read"],
  "azp": "usuario",
  "email": "usuario@ejemplo.com",
  "scope": [],
  "typ": "access"
}
```

## Roles Disponibles

- super_admin_write
- super_admin_read
- admin_write
- admin_read
- user_write
- user_read

## Integración en Aplicación React

### Paso 1: Copiar archivos de ejemplo

Copia estos archivos de `src/ejemplos-react/` a tu aplicación React:

1. `useLoginPopup.ts` - Hook personalizado para manejar el login
2. `EjemploConHook.tsx` - Ejemplo de uso del hook

### Paso 2: Usar en tu aplicación

```tsx
import { useLoginPopup } from './hooks/useLoginPopup';

export const MiComponente = () => {
  const { token, userData, openLoginPopup, clearToken } = useLoginPopup();

  return (
    <div>
      {!token ? (
        <button onClick={openLoginPopup}>Iniciar Sesión</button>
      ) : (
        <div>
          <p>Usuario: {userData?.sub}</p>
          <button onClick={clearToken}>Cerrar Sesión</button>
        </div>
      )}
    </div>
  );
};
```

### Paso 3: Usar el token en llamadas API

```tsx
const llamarAPI = async () => {
  const response = await fetch('https://tu-api.com/endpoint', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  const data = await response.json();
  return data;
};
```

Ver `EJEMPLO_REACT.md` para más opciones de integración (Context API, componentes, etc.)
