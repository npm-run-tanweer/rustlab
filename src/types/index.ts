export * from './documentation';
export * from './exercise';
export * from './visualization';

import { ExerciseProgress } from './exercise';

export interface AppConfig {
  name: string;
  description: string;
  version: string;
  repository: string;
}

export interface UserProgress {
  completedChapters: string[];
  bookmarkedChapters: string[];
  exerciseProgress: Record<string, ExerciseProgress>;
  playgroundSnippets: PlaygroundSnippet[];
  lastVisitedChapter?: string;
}

export interface PlaygroundSnippet {
  id: string;
  title: string;
  code: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ThemeConfig {
  theme: 'light' | 'dark' | 'system';
  accentColor?: string;
}

export interface SearchIndex {
  documents: SearchDocument[];
  lastUpdated: Date;
}

export interface SearchDocument {
  id: string;
  type: 'chapter' | 'exercise' | 'project' | 'reference';
  title: string;
  slug: string;
  category: string;
  content: string;
  tags: string[];
}