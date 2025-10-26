// src/app/(admin)/admin/problems/create/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function CreateProblemPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'easy',
    score: 10,
    tags: [] as string[],
    examples: [{ input: '', output: '', explanation: '' }],
    testCases: [{ input: '', expectedOutput: '', isHidden: true }],
    constraints: {
      timeLimit: 2000,
      memoryLimit: 256,
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      await axios.post('/api/admin/problems', formData);
      toast.success('Problem created successfully');
      router.push('/admin/problems');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create problem');
    } finally {
      setIsLoading(false);
    }
  };

  const addExample = () => {
    setFormData({
      ...formData,
      examples: [...formData.examples, { input: '', output: '', explanation: '' }],
    });
  };

  const removeExample = (index: number) => {
    setFormData({
      ...formData,
      examples: formData.examples.filter((_, i) => i !== index),
    });
  };

  const addTestCase = () => {
    setFormData({
      ...formData,
      testCases: [
        ...formData.testCases,
        { input: '', expectedOutput: '', isHidden: true },
      ],
    });
  };

  const removeTestCase = (index: number) => {
    setFormData({
      ...formData,
      testCases: formData.testCases.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <Link
          href="/admin/problems"
          className="text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Create Problem</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-4">
          <h2 className="text-xl font-semibold">Basic Information</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              required
              rows={6}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty *
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) =>
                  setFormData({ ...formData, difficulty: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Score *
              </label>
              <input
                type="number"
                required
                min="1"
                max="100"
                value={formData.score}
                onChange={(e) =>
                  setFormData({ ...formData, score: parseInt(e.target.value) })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Examples */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Examples</h2>
            <button
              type="button"
              onClick={addExample}
              className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Example
            </button>
          </div>

          {formData.examples.map((example, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Example {index + 1}</h3>
                {formData.examples.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeExample(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Input
                </label>
                <textarea
                  rows={2}
                  value={example.input}
                  onChange={(e) => {
                    const newExamples = [...formData.examples];
                    newExamples[index].input = e.target.value;
                    setFormData({ ...formData, examples: newExamples });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Output
                </label>
                <textarea
                  rows={2}
                  value={example.output}
                  onChange={(e) => {
                    const newExamples = [...formData.examples];
                    newExamples[index].output = e.target.value;
                    setFormData({ ...formData, examples: newExamples });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Explanation (Optional)
                </label>
                <textarea
                  rows={2}
                  value={example.explanation}
                  onChange={(e) => {
                    const newExamples = [...formData.examples];
                    newExamples[index].explanation = e.target.value;
                    setFormData({ ...formData, examples: newExamples });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Test Cases */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Test Cases</h2>
            <button
              type="button"
              onClick={addTestCase}
              className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Test Case
            </button>
          </div>

          {formData.testCases.map((testCase, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Test Case {index + 1}</h3>
                {formData.testCases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTestCase(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Input
                  </label>
                  <textarea
                    rows={3}
                    value={testCase.input}
                    onChange={(e) => {
                      const newTestCases = [...formData.testCases];
                      newTestCases[index].input = e.target.value;
                      setFormData({ ...formData, testCases: newTestCases });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Expected Output
                  </label>
                  <textarea
                    rows={3}
                    value={testCase.expectedOutput}
                    onChange={(e) => {
                      const newTestCases = [...formData.testCases];
                      newTestCases[index].expectedOutput = e.target.value;
                      setFormData({ ...formData, testCases: newTestCases });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={testCase.isHidden}
                  onChange={(e) => {
                    const newTestCases = [...formData.testCases];
                    newTestCases[index].isHidden = e.target.checked;
                    setFormData({ ...formData, testCases: newTestCases });
                  }}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Hidden (not visible to users)</span>
              </label>
            </div>
          ))}
        </div>

        {/* Constraints */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-4">
          <h2 className="text-xl font-semibold">Constraints</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time Limit (ms)
              </label>
              <input
                type="number"
                value={formData.constraints.timeLimit}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    constraints: {
                      ...formData.constraints,
                      timeLimit: parseInt(e.target.value),
                    },
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Memory Limit (MB)
              </label>
              <input
                type="number"
                value={formData.constraints.memoryLimit}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    constraints: {
                      ...formData.constraints,
                      memoryLimit: parseInt(e.target.value),
                    },
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end space-x-4">
          <Link
            href="/admin/problems"
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Creating...' : 'Create Problem'}
          </button>
        </div>
      </form>
    </div>
  );
}