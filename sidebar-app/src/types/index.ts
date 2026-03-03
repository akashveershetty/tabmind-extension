export interface Tab {
  id: string;
  title: string;
  url: string;
  domain: string;
  lastAccessed: Date;
  favicon?: string;
}

export interface Project {
  id: string;
  title: string;
  emoji: string;
  category: string;
  tabs: Tab[];
  summary: string;
  keyTakeaways: string[];
  nextSteps: string[];
  lastUpdated: Date;
  aiUpdated?: boolean;
}

export type ViewMode = 'list' | 'detail';
export type Mode = 'normal' | 'merge' | 'split';


