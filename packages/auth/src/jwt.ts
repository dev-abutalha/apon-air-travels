import jwt from 'jsonwebtoken';

const EXPIRES_IN = '7d';

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET must be configured in production');
  }
  return 'fallback-dev-secret-change-in-production';
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, getSecret(), { algorithm: 'HS256', expiresIn: EXPIRES_IN });
}

export function verifyToken(token: string): JWTPayload {
  const payload = jwt.verify(token, getSecret(), { algorithms: ['HS256'] });
  if (
    typeof payload === 'string' ||
    typeof payload.userId !== 'string' ||
    typeof payload.email !== 'string' ||
    typeof payload.role !== 'string'
  ) {
    throw new Error('Invalid session token');
  }
  return payload as JWTPayload;
}
