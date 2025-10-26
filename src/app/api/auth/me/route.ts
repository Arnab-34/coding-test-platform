import { requireAuth } from "@/lib/auth/middleware";
import User from "@/lib/db/models/User";
import { NextRequest, NextResponse } from "next/server";

// src/app/api/auth/me/route.ts
export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (auth.response) return auth.response;
  
  const user = await User.findById(auth.user!.userId).select('-password');
  return NextResponse.json({ user });
}