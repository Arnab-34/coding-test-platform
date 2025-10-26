// src/lib/auth/session.ts
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { JWTPayload, UserRole } from '@/lib/types/user.types';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'
);

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface SessionData {
  userId: string;
  email: string;
  role: UserRole;
}

/**
 * Create JWT token
 */
export async function createToken(payload: SessionData): Promise<string> {
  const expiresIn = JWT_EXPIRES_IN.endsWith('d')
    ? parseInt(JWT_EXPIRES_IN) * 24 * 60 * 60
    : parseInt(JWT_EXPIRES_IN);

  const token = await new SignJWT(payload as any)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${expiresIn}s`)
    .sign(JWT_SECRET);

  return token;
}

/**
 * Verify JWT token
 */
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

/**
 * Set session cookie
 */
export async function setSession(sessionData: SessionData): Promise<string> {
  const token = await createToken(sessionData);
  const expiresInDays = JWT_EXPIRES_IN.endsWith('d')
    ? parseInt(JWT_EXPIRES_IN)
    : Math.ceil(parseInt(JWT_EXPIRES_IN) / (24 * 60 * 60));

  const cookieStore = await cookies();
  cookieStore.set('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: expiresInDays * 24 * 60 * 60,
    path: '/',
  });

  return token;
}

/**
 * Get session from cookie
 */
export async function getSession(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;

  if (!token) {
    return null;
  }

  return verifyToken(token);
}

/**
 * Clear session cookie
 */
export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete('auth_token');
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession();
  return session !== null;
}

/**
 * Check if user is admin
 */
export async function isAdmin(): Promise<boolean> {
  const session = await getSession();
  return session?.role === UserRole.ADMIN;
}

/**
 * Get user ID from session
 */
export async function getUserId(): Promise<string | null> {
  const session = await getSession();
  return session?.userId || null;
}

/**
 * Verify session and get user data
 */
export async function verifySession(): Promise<SessionData | null> {
  const session = await getSession();
  
  if (!session) {
    return null;
  }

  return {
    userId: session.userId,
    email: session.email,
    role: session.role,
  };
}