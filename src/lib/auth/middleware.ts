// src/lib/auth/middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './session';
import { UserRole } from '@/lib/types/user.types';

/**
 * Middleware to protect routes
 */
export async function authMiddleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;

  // Public routes
  const publicRoutes = ['/login', '/register', '/'];
  const isPublicRoute = publicRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route)
  );

  // If no token and trying to access protected route
  if (!token && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If token exists, verify it
  if (token) {
    const payload = await verifyToken(token);

    // Invalid token
    if (!payload) {
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('auth_token');
      return response;
    }

    // Admin routes protection
    if (request.nextUrl.pathname.startsWith('/admin')) {
      if (payload.role !== UserRole.ADMIN) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }

    // User routes protection
    if (request.nextUrl.pathname.startsWith('/dashboard') || 
        request.nextUrl.pathname.startsWith('/test')) {
      if (payload.role !== UserRole.USER && payload.role !== UserRole.ADMIN) {
        return NextResponse.redirect(new URL('/login', request.url));
      }
    }

    // Redirect authenticated users away from auth pages
    if (isPublicRoute && request.nextUrl.pathname !== '/') {
      if (payload.role === UserRole.ADMIN) {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

/**
 * API route authentication helper
 */
export async function authenticateRequest(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;

  if (!token) {
    return { authenticated: false, user: null, error: 'No token provided' };
  }

  const payload = await verifyToken(token);

  if (!payload) {
    return { authenticated: false, user: null, error: 'Invalid token' };
  }

  return {
    authenticated: true,
    user: {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    },
    error: null,
  };
}

/**
 * Require authentication for API routes
 */
export async function requireAuth(request: NextRequest) {
  const auth = await authenticateRequest(request);

  if (!auth.authenticated) {
    return {
      error: auth.error,
      response: NextResponse.json(
        { error: auth.error || 'Unauthorized' },
        { status: 401 }
      ),
    };
  }

  return { user: auth.user, error: null, response: null };
}

/**
 * Require admin role for API routes
 */
export async function requireAdmin(request: NextRequest) {
  const auth = await requireAuth(request);

  if (auth.error) {
    return auth;
  }

  if (auth.user?.role !== UserRole.ADMIN) {
    return {
      error: 'Forbidden',
      response: NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      ),
    };
  }

  return { user: auth.user, error: null, response: null };
}