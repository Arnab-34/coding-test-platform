// src/components/admin/ProblemForm.tsx
'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select } from '../ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface ProblemFormData {
  title: string;
  description: string;
  difficulty: string;
  score: number;
  tags: string[];
  examples: Array<{
    input: string;
    output: string;
    explanation: string;
  }>;
  testCases: Array<{
    input: string;
    expectedOutput: string;
    isHidden: boolean;
  }>;
  constraints: {
    timeLimit: number;
    memoryLimit: number;
  };
}

interface ProblemFormProps {
  initialData?: Partial<ProblemFormData>;
  onSubmit: (data: ProblemFormData) => void;
  isLoading?: boolean;
}

export const ProblemForm: React.FC<ProblemFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState<ProblemFormData>({
    title: initialData?.title || '',
    description: initialData?.description || '',
    difficulty: initialData?.difficulty || 'easy',
    score: initialData?.score || 10,
    tags: initialData?.tags || [],
    examples: initialData?.examples || [{ input: '', output: '', explanation: '' }],
    testCases: initialData?.testCases || [{ input: '', expectedOutput: '', isHidden: true }],
    constraints: initialData?.constraints || { timeLimit: 2000, memoryLimit: 256 },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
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

  const updateExample = (index: number, field: string, value: string) => {
    const newExamples = [...formData.examples];
    newExamples[index] = { ...newExamples[index], [field]: value };
    setFormData({ ...formData, examples: newExamples });
  };

  const addTestCase = () => {
    setFormData({
      ...formData,
      testCases: [...formData.testCases, { input: '', expectedOutput: '', isHidden: true }],
    });
  };

  const removeTestCase = (index: number) => {
    setFormData({
      ...formData,
      testCases: formData.testCases.filter((_, i) => i !== index),
    });
  };

  const updateTestCase = (index: number, field: string, value: string | boolean) => {
    const newTestCases = [...formData.testCases];
    newTestCases[index] = { ...newTestCases[index], [field]: value };
    setFormData({ ...formData, testCases: newTestCases });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Problem title"
            />
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <textarea
              id="description"
              required
              rows={6}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Problem description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="difficulty">Difficulty *</Label>
              <Select
                id="difficulty"
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="score">Score *</Label>
              <Input
                id="score"
                type="number"
                required
                min="1"
                max="100"
                value={formData.score}
                onChange={(e) => setFormData({ ...formData, score: parseInt(e.target.value) })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Examples */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Examples</CardTitle>
            <Button type="button" size="sm" onClick={addExample}>
              <Plus className="w-4 h-4 mr-1" />
              Add Example
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.examples.map((example, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Example {index + 1}</h4>
                {formData.examples.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeExample(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <div>
                <Label>Input</Label>
                <textarea
                  rows={2}
                  value={example.input}
                  onChange={(e) => updateExample(index, 'input', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <Label>Output</Label>
                <textarea
                  rows={2}
                  value={example.output}
                  onChange={(e) => updateExample(index, 'output', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <Label>Explanation (Optional)</Label>
                <textarea
                  rows={2}
                  value={example.explanation}
                  onChange={(e) => updateExample(index, 'explanation', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Test Cases */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Test Cases</CardTitle>
            <Button type="button" size="sm" onClick={addTestCase}>
              <Plus className="w-4 h-4 mr-1" />
              Add Test Case
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.testCases.map((testCase, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Test Case {index + 1}</h4>
                {formData.testCases.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeTestCase(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Input</Label>
                  <textarea
                    rows={3}
                    value={testCase.input}
                    onChange={(e) => updateTestCase(index, 'input', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <Label>Expected Output</Label>
                  <textarea
                    rows={3}
                    value={testCase.expectedOutput}
                    onChange={(e) => updateTestCase(index, 'expectedOutput', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={testCase.isHidden}
                  onChange={(e) => updateTestCase(index, 'isHidden', e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm">Hidden (not visible to users)</span>
              </label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Constraints */}
      <Card>
        <CardHeader>
          <CardTitle>Constraints</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="timeLimit">Time Limit (ms)</Label>
              <Input
                id="timeLimit"
                type="number"
                value={formData.constraints.timeLimit}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    constraints: { ...formData.constraints, timeLimit: parseInt(e.target.value) },
                  })
                }
              />
            </div>
            <div>
              <Label htmlFor="memoryLimit">Memory Limit (MB)</Label>
              <Input
                id="memoryLimit"
                type="number"
                value={formData.constraints.memoryLimit}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    constraints: { ...formData.constraints, memoryLimit: parseInt(e.target.value) },
                  })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-end space-x-4">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Save Problem'}
        </Button>
      </div>
    </form>
  );
};
