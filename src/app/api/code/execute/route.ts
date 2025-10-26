// src/app/api/code/execute/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { judge0Client } from '@/lib/judge0/client';
import { JUDGE0_STATUS } from '@/lib/judge0/languageConfig';
import { codeExecutionSchema } from '@/lib/utils/validation';
import { ERROR_MESSAGES } from '@/lib/utils/constants';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    const body = await request.json();

    // Validate input
    const validation = codeExecutionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { code, language, input } = validation.data;

    // Execute code with Judge0
    const result = await judge0Client.executeCode(
      code,
      language,
      input || ''
    );

    // Format response
    const response: any = {
      statusId: result.status.id,
      status: result.status.description,
      time: result.time || '0',
      memory: result.memory || 0,
    };

    // Handle different statuses
    if (result.status.id === JUDGE0_STATUS.ACCEPTED) {
      response.output = result.stdout || '';
      response.success = true;
    } else if (result.status.id === JUDGE0_STATUS.COMPILATION_ERROR) {
      response.error = result.compile_output || 'Compilation error';
      response.success = false;
    } else if (result.stderr) {
      response.error = result.stderr;
      response.success = false;
    } else if (result.message) {
      response.error = result.message;
      response.success = false;
    } else {
      response.output = result.stdout || '';
      response.success = false;
    }

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Code execution error:', error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.CODE_EXECUTION_FAILED },
      { status: 500 }
    );
  }
}