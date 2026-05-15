export type Category = 'landscape' | 'portraits' | 'architecture' | 'abstract' | 'nature' | 'other';

export interface CategoryConfig {
  id: Category;
  label: string;
  emoji: string;
  description: string;
  color: string;
  gradient: string;
  projectId: string;
  imgField: string;
  descField: string;
  tagsField: string;
}

export interface MediaItem {
  id: string;
  title: string;
  imageUrl: string;
  description: string;
  tags: string;
  category: Category;
  uploadedAt?: string;
}

export interface UploadResult {
  category: Category;
  description: string;
  tags: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}
