// src/lib/judge0/languageConfig.ts
import { ProgrammingLanguage } from '@/lib/types/submission.types';

export interface LanguageConfig {
  id: number;
  name: string;
  displayName: string;
  extension: string;
  monacoLanguage: string;
  boilerplate: string;
}

export const LANGUAGE_CONFIG: Record<ProgrammingLanguage, LanguageConfig> = {
  [ProgrammingLanguage.JAVASCRIPT]: {
    id: 63,
    name: 'JavaScript',
    displayName: 'JavaScript (Node.js 12.14.0)',
    extension: 'js',
    monacoLanguage: 'javascript',
    boilerplate: `// Write your JavaScript code here
function solve() {
    // Your code here
}

// Read input
const input = require('fs').readFileSync('/dev/stdin', 'utf8').trim();
console.log(solve(input));`,
  },
  [ProgrammingLanguage.PYTHON]: {
    id: 71,
    name: 'Python',
    displayName: 'Python (3.8.1)',
    extension: 'py',
    monacoLanguage: 'python',
    boilerplate: `# Write your Python code here
def solve():
    # Your code here
    pass

# Read input
import sys
input_data = sys.stdin.read().strip()
print(solve(input_data))`,
  },
  [ProgrammingLanguage.JAVA]: {
    id: 62,
    name: 'Java',
    displayName: 'Java (OpenJDK 13.0.1)',
    extension: 'java',
    monacoLanguage: 'java',
    boilerplate: `import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        // Write your Java code here
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String input = br.readLine();
        
        // Your code here
        System.out.println(solve(input));
    }
    
    static String solve(String input) {
        // Your solution here
        return "";
    }
}`,
  },
  [ProgrammingLanguage.CPP]: {
    id: 54,
    name: 'C++',
    displayName: 'C++ (GCC 9.2.0)',
    extension: 'cpp',
    monacoLanguage: 'cpp',
    boilerplate: `#include <iostream>
#include <string>
using namespace std;

// Write your C++ code here
string solve(string input) {
    // Your code here
    return "";
}

int main() {
    string input;
    getline(cin, input);
    cout << solve(input) << endl;
    return 0;
}`,
  },
};

// Judge0 Status IDs
export const JUDGE0_STATUS = {
  IN_QUEUE: 1,
  PROCESSING: 2,
  ACCEPTED: 3,
  WRONG_ANSWER: 4,
  TIME_LIMIT_EXCEEDED: 5,
  COMPILATION_ERROR: 6,
  RUNTIME_ERROR_SIGSEGV: 7,
  RUNTIME_ERROR_SIGXFSZ: 8,
  RUNTIME_ERROR_SIGFPE: 9,
  RUNTIME_ERROR_SIGABRT: 10,
  RUNTIME_ERROR_NZEC: 11,
  RUNTIME_ERROR_OTHER: 12,
  INTERNAL_ERROR: 13,
  EXEC_FORMAT_ERROR: 14,
} as const;

export const getLanguageById = (languageId: number): ProgrammingLanguage | null => {
  const entry = Object.entries(LANGUAGE_CONFIG).find(
    ([_, config]) => config.id === languageId
  );
  return entry ? (entry[0] as ProgrammingLanguage) : null;
};

export const getLanguageConfig = (language: ProgrammingLanguage): LanguageConfig => {
  return LANGUAGE_CONFIG[language];
};