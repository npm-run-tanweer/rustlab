export type ExerciseType =
  | 'multiple-choice'
  | 'predict-output'
  | 'find-error'
  | 'fix-code'
  | 'complete-code'
  | 'write-function'
  | 'implement-structure'
  | 'debug-program'
  | 'project-challenge';

export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface Exercise {
  id: string;
  title: string;
  description: string;
  type: ExerciseType;
  difficulty: ExerciseDifficulty;
  chapterSlug: string;
  starterCode?: string;
  solution?: string;
  testCases: TestCase[];
  hints: string[];
  explanation: string;
  points: number;
}

export interface TestCase {
  input?: string;
  expectedOutput?: string;
  shouldCompile: boolean;
  description: string;
}

export interface ExerciseAttempt {
  exerciseId: string;
  userCode: string;
  passed: boolean;
  testResults: TestResult[];
  completedAt?: Date;
  attempts: number;
}

export interface TestResult {
  testCase: TestCase;
  passed: boolean;
  actualOutput?: string;
  compileError?: string;
  runtimeError?: string;
}

export interface PredictFirstExercise {
  id: string;
  title: string;
  code: string;
  question: string;
  options: PredictOption[];
  correctAnswer: number;
  explanation: string;
  compilerError?: string;
  relatedChapter: string;
}

export interface PredictOption {
  text: string;
  isCorrect: boolean;
}

export interface ExerciseProgress {
  exerciseId: string;
  completed: boolean;
  bestScore: number;
  attempts: number;
  lastAttempt?: Date;
}