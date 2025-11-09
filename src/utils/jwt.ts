import { v4 as uuidv4 } from 'uuid';

interface JwtPayload {
  sub: string;
  aud: string;
  iss: string;
  exp: number;
  nbf: number;
  iat: number;
  jti: string;
  roles: string[];
  azp: string;
  email: string;
  scope: string[];
  typ: string;
}

function base64UrlEncode(str: string): string {
  return btoa(str)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

export function generarJWT(username: string, email: string, roles: string[]): string {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + 300;
  const nbf = iat;

  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };

  const payload: JwtPayload = {
    sub: username,
    aud: 'ldap.com',
    iss: 'auth_server',
    exp: exp,
    nbf: nbf,
    iat: iat,
    jti: uuidv4(),
    roles: roles,
    azp: username,
    email: email,
    scope: [],
    typ: 'access'
  };

  const headerEncoded = base64UrlEncode(JSON.stringify(header));
  const payloadEncoded = base64UrlEncode(JSON.stringify(payload));
  const signature = base64UrlEncode('mock-signature');

  return `${headerEncoded}.${payloadEncoded}.${signature}`;
}

