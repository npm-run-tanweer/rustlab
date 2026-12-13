export interface ChapterMetadata {
  title: string;
  slug: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  prerequisites: string[];
  learningObjectives: string[];
  estimatedReadingTime: number;
  previousChapter?: string;
  nextChapter?: string;
  relatedChapters: string[];
  interactiveLabs: string[];
  exercises: string[];
}

export interface Chapter {
  metadata: ChapterMetadata;
  content: string;
}

export interface SidebarItem {
  title: string;
  slug?: string;
  children?: SidebarItem[];
  isCategory?: boolean;
}

export interface SidebarCategory {
  title: string;
  items: SidebarItem[];
}

export interface TocItem {
  id: string;
  title: string;
  level: number;
  children?: TocItem[];
}

export interface SearchResult {
  type: 'documentation' | 'lab' | 'exercise' | 'project' | 'reference';
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  score: number;
}

export interface SearchResults {
  documentation: SearchResult[];
  labs: SearchResult[];
  exercises: SearchResult[];
  projects: SearchResult[];
  reference: SearchResult[];
}

export interface CodeExample {
  code: string;
  filename?: string;
  output?: string;
  editable?: boolean;
  highlightLines?: number[];
}

export interface Callout {
  type: 'note' | 'tip' | 'warning' | 'danger' | 'info';
  title?: string;
  content: string;
}

export interface ComparisonTable {
  headers: string[];
  rows: (string | { value: string; highlight?: boolean })[][];
}

export interface Diagram {
  type: 'mermaid' | 'svg' | 'custom';
  content: string;
  alt: string;
}