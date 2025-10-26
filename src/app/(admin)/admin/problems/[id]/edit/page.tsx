// src/app/(admin)/admin/problems/[id]/edit/page.tsx (REWRITTEN)
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { ProblemForm } from '@/components/admin/ProblemForm';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

export default function EditProblemPage() {
  const params = useParams();
  const router = useRouter();
  const problemId = params.id as string;

  const [problem, setProblem] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProblem();
  }, [problemId]);

  const fetchProblem = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`/api/admin/problems/${problemId}`);
      setProblem(response.data.problem);
    } catch (error: any) {
      console.error('Failed to fetch problem:', error);
      toast.error('Failed to load problem');
      router.push('/admin/problems');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      await axios.put(`/api/admin/problems/${problemId}`, data);
      toast.success('Problem updated successfully');
      router.push('/admin/problems');
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Failed to update problem';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" text="Loading problem..." />
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600 mb-4">Problem not found</p>
          <Link
            href="/admin/problems"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Problems
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          href="/admin/problems"
          className="text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Problem</h1>
          <p className="text-sm text-gray-600 mt-1">Update problem details and test cases</p>
        </div>
      </div>

      {/* Problem Form */}
      <ProblemForm
        initialData={{
          title: problem.title,
          description: problem.description,
          difficulty: problem.difficulty,
          score: problem.score,
          tags: problem.tags || [],
          examples: problem.examples || [{ input: '', output: '', explanation: '' }],
          testCases: problem.testCases || [{ input: '', expectedOutput: '', isHidden: true }],
          constraints: problem.constraints || { timeLimit: 2000, memoryLimit: 256 },
        }}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />
    </div>
  );
}