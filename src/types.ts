export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  gender: 'masculino' | 'feminino' | 'nao_informado';
  preferredTranslation: string;
  darkMode: boolean;
  streak: number;
  lastCompletedAt?: string;
  favoriteDevotionalIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Devotional {
  id: string;
  uid: string;
  day: number;
  date: string;
  title: string;
  content: string;
  reflectionQuestion: string;
  prayer: string;
  book: string;
  chapter: number;
  verseReference: string;
  audioUrl?: string;
  isFavorite: boolean;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}
