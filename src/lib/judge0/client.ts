// src/lib/judge0/client.ts
import axios, { AxiosInstance } from 'axios';
import { ProgrammingLanguage } from '@/lib/types/submission.types';
import { LANGUAGE_CONFIG, JUDGE0_STATUS } from './languageConfig';

interface Judge0SubmissionRequest {
  source_code: string;
  language_id: number;
  stdin?: string;
  expected_output?: string;
  cpu_time_limit?: number;
  memory_limit?: number;
}

interface Judge0SubmissionResponse {
  token: string;
}

interface Judge0StatusResponse {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  status: {
    id: number;
    description: string;
  };
  time: string | null;
  memory: number | null;
}

class Judge0Client {
  private client: AxiosInstance;
  private isRapidAPI: boolean;

  constructor() {
    const apiUrl = process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com';
    this.isRapidAPI = apiUrl.includes('rapidapi.com');

    this.client = axios.create({
      baseURL: apiUrl,
      headers: this.isRapidAPI
        ? {
            'X-RapidAPI-Key': process.env.JUDGE0_API_KEY || '',
            'X-RapidAPI-Host': process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com',
            'Content-Type': 'application/json',
          }
        : {
            'Content-Type': 'application/json',
          },
    });
  }

  /**
   * Submit code for execution
   */
  async submitCode(
    code: string,
    language: ProgrammingLanguage,
    stdin: string = '',
    expectedOutput?: string,
    timeLimit: number = 2,
    memoryLimit: number = 256000
  ): Promise<string> {
    try {
      const languageConfig = LANGUAGE_CONFIG[language];

      const payload: Judge0SubmissionRequest = {
        source_code: Buffer.from(code).toString('base64'),
        language_id: languageConfig.id,
        stdin: stdin ? Buffer.from(stdin).toString('base64') : undefined,
        expected_output: expectedOutput
          ? Buffer.from(expectedOutput).toString('base64')
          : undefined,
        cpu_time_limit: timeLimit,
        memory_limit: memoryLimit,
      };

      const response = await this.client.post<Judge0SubmissionResponse>(
        '/submissions?base64_encoded=true&wait=false',
        payload
      );

      return response.data.token;
    } catch (error: any) {
      console.error('Judge0 submission error:', error.response?.data || error.message);
      throw new Error('Failed to submit code for execution');
    }
  }

  /**
   * Get submission status
   */
  async getSubmissionStatus(token: string): Promise<Judge0StatusResponse> {
    try {
      const response = await this.client.get<Judge0StatusResponse>(
        `/submissions/${token}?base64_encoded=true`
      );

      // Decode base64 outputs
      const data = response.data;
      return {
        stdout: data.stdout ? Buffer.from(data.stdout, 'base64').toString('utf-8') : null,
        stderr: data.stderr ? Buffer.from(data.stderr, 'base64').toString('utf-8') : null,
        compile_output: data.compile_output
          ? Buffer.from(data.compile_output, 'base64').toString('utf-8')
          : null,
        message: data.message,
        status: data.status,
        time: data.time,
        memory: data.memory,
      };
    } catch (error: any) {
      console.error('Judge0 status check error:', error.response?.data || error.message);
      throw new Error('Failed to check submission status');
    }
  }

  /**
   * Wait for submission to complete (with polling)
   */
  async waitForSubmission(
    token: string,
    maxAttempts: number = 10,
    delayMs: number = 1000
  ): Promise<Judge0StatusResponse> {
    for (let i = 0; i < maxAttempts; i++) {
      const status = await this.getSubmissionStatus(token);

      // Check if processing is complete
      if (
        status.status.id !== JUDGE0_STATUS.IN_QUEUE &&
        status.status.id !== JUDGE0_STATUS.PROCESSING
      ) {
        return status;
      }

      // Wait before next poll
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    throw new Error('Submission timeout: took too long to execute');
  }

  /**
   * Execute code and wait for result
   */
  async executeCode(
    code: string,
    language: ProgrammingLanguage,
    stdin: string = '',
    expectedOutput?: string,
    timeLimit: number = 2,
    memoryLimit: number = 256000
  ): Promise<Judge0StatusResponse> {
    const token = await this.submitCode(
      code,
      language,
      stdin,
      expectedOutput,
      timeLimit,
      memoryLimit
    );
    return this.waitForSubmission(token);
  }

  /**
   * Batch submit multiple test cases
   */
  async submitBatch(
    code: string,
    language: ProgrammingLanguage,
    testCases: Array<{ input: string; expectedOutput: string }>,
    timeLimit: number = 2,
    memoryLimit: number = 256000
  ): Promise<string[]> {
    try {
      const languageConfig = LANGUAGE_CONFIG[language];
      const submissions = testCases.map((tc) => ({
        source_code: Buffer.from(code).toString('base64'),
        language_id: languageConfig.id,
        stdin: Buffer.from(tc.input).toString('base64'),
        expected_output: Buffer.from(tc.expectedOutput).toString('base64'),
        cpu_time_limit: timeLimit,
        memory_limit: memoryLimit,
      }));

      const response = await this.client.post<{ token: string }[]>(
        '/submissions/batch?base64_encoded=true',
        { submissions }
      );

      return response.data.map((item) => item.token);
    } catch (error: any) {
      console.error('Judge0 batch submission error:', error.response?.data || error.message);
      throw new Error('Failed to submit batch execution');
    }
  }

  /**
   * Get batch submission results
   */
  async getBatchResults(tokens: string[]): Promise<Judge0StatusResponse[]> {
    const tokenString = tokens.join(',');
    try {
      const response = await this.client.get<Judge0StatusResponse[]>(
        `/submissions/batch?tokens=${tokenString}&base64_encoded=true`
      );

      // Decode all base64 outputs
      return response.data.map((data) => ({
        stdout: data.stdout ? Buffer.from(data.stdout, 'base64').toString('utf-8') : null,
        stderr: data.stderr ? Buffer.from(data.stderr, 'base64').toString('utf-8') : null,
        compile_output: data.compile_output
          ? Buffer.from(data.compile_output, 'base64').toString('utf-8')
          : null,
        message: data.message,
        status: data.status,
        time: data.time,
        memory: data.memory,
      }));
    } catch (error: any) {
      console.error('Judge0 batch results error:', error.response?.data || error.message);
      throw new Error('Failed to get batch results');
    }
  }
}

// Export singleton instance
export const judge0Client = new Judge0Client();
export default judge0Client;