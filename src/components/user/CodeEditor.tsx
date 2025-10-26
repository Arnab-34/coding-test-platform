// src/components/user/CodeEditor.tsx
'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { ProgrammingLanguage } from '@/lib/types/submission.types';
import { LoadingSpinner } from '../shared/LoadingSpinner';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[400px]">
      <LoadingSpinner text="Loading editor..." />
    </div>
  ),
});

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: ProgrammingLanguage;
  height?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language,
  height = '400px',
}) => {
  const getMonacoLanguage = (lang: ProgrammingLanguage): string => {
    const languageMap: Record<ProgrammingLanguage, string> = {
      javascript: 'javascript',
      python: 'python',
      java: 'java',
      cpp: 'cpp',
    };
    return languageMap[lang];
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <MonacoEditor
        height={height}
        language={getMonacoLanguage(language)}
        theme="vs-dark"
        value={value}
        onChange={(value) => onChange(value || '')}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
        }}
      />
    </div>
  );
};