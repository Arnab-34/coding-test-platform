// src/components/user/LanguageSelector.tsx
'use client';

import React from 'react';
import { Code2 } from 'lucide-react';
import { ProgrammingLanguage } from '@/lib/types/submission.types';
import { LANGUAGE_CONFIG } from '@/lib/judge0/languageConfig';

interface LanguageSelectorProps {
  value: ProgrammingLanguage;
  onChange: (language: ProgrammingLanguage) => void;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="flex items-center space-x-3 bg-white p-4 rounded-lg border border-gray-200">
      <Code2 className="w-5 h-5 text-gray-600" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as ProgrammingLanguage)}
        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        {Object.entries(LANGUAGE_CONFIG).map(([key, config]) => (
          <option key={key} value={key}>
            {config.displayName}
          </option>
        ))}
      </select>
    </div>
  );
};