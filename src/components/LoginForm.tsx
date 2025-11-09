import { useState } from 'react';
import { generarJWT } from '../utils/jwt';
import './LoginForm.css';

const ROLES_DISPONIBLES = [
  'super_admin_write',
  'super_admin_read',
  'admin_write',
  'admin_read',
  'user_write',
  'user_read',
];

export const LoginForm = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [rolesSeleccionados, setRolesSeleccionados] = useState<string[]>([]);
  const [error, setError] = useState('');

  const toggleRole = (role: string) => {
    if (rolesSeleccionados.includes(role)) {
      setRolesSeleccionados(rolesSeleccionados.filter((r) => r !== role));
    } else {
      setRolesSeleccionados([...rolesSeleccionados, role]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !email || rolesSeleccionados.length === 0) {
      setError('Todos los campos son obligatorios y debe seleccionar al menos un rol');
      return;
    }

    const token = generarJWT(username, email, rolesSeleccionados);
    
    if (window.opener) {
      window.opener.postMessage(
        { type: 'LOGIN_SUCCESS', token: token },
        '*'
      );
      setTimeout(() => window.close(), 100);
    } else {
      setError('Token generado: ' + token);
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Login LDAP Mock</h2>
        
        <div className="form-group">
          <label htmlFor="username">Usuario</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Ingrese su usuario"
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Ingrese su email"
          />
        </div>

        <div className="form-group">
          <label>Roles</label>
          <div className="roles-container">
            {ROLES_DISPONIBLES.map((role) => (
              <div key={role} className="role-item">
                <input
                  type="checkbox"
                  id={role}
                  checked={rolesSeleccionados.includes(role)}
                  onChange={() => toggleRole(role)}
                />
                <label htmlFor={role}>{role}</label>
              </div>
            ))}
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button type="submit">
          Iniciar Sesión
        </button>
      </form>
    </div>
  );
};
