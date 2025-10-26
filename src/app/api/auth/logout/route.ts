// src/app/api/auth/logout/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { clearSession } from '@/lib/auth/session';
import { SUCCESS_MESSAGES } from '@/lib/utils/constants';

export async function POST(request: NextRequest) {
  try {
    // Clear the session cookie
    await clearSession();

    const response = NextResponse.json(
      { message: SUCCESS_MESSAGES.LOGOUT_SUCCESS },
      { status: 200 }
    );

    // Also delete the cookie in the response
    response.cookies.delete('auth_token');

    return response;
  } catch (error: any) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Failed to logout' },
      { status: 500 }
    );
  }
}