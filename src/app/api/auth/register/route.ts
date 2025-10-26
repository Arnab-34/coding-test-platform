// src/app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/db/models/User';
import { setSession } from '@/lib/auth/session';
import { registerSchema } from '@/lib/utils/validation';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '@/lib/utils/constants';
import { UserRole } from '@/lib/types/user.types';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate input
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { name, email, password } = validation.data;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.USER_EXISTS },
        { status: 409 }
      );
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
      role: UserRole.USER,
    });

    // Create session
    const token = await setSession({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Return user data
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };

    return NextResponse.json(
      {
        message: SUCCESS_MESSAGES.REGISTER_SUCCESS,
        user: userData,
        token,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.SERVER_ERROR },
      { status: 500 }
    );
  }
}