export type ReadingStatus = 'WANT_TO_READ' | 'READING' | 'READ' | 'ABANDONED' | 'FAVORITED';

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  synopsis?: string;
  pages?: number;
  currentPage?: number;
  rating: number; // 0 a 5
  status: ReadingStatus;
  genres: string[];
  notes?: string;
  startDate?: string;
  finishDate?: string;
  shelfIds?: string[];
}

export const READING_STATUS_MAP: Record<
  ReadingStatus,
  { label: string; color: string; textColor: string; icon: string }
> = {
  WANT_TO_READ: {
    label: 'Quero ler',
    color: 'blue-grey-1',
    textColor: 'blue-grey-8',
    icon: 'bookmark_border',
  },
  READING: {
    label: 'Lendo',
    color: 'orange-1',
    textColor: 'orange-9',
    icon: 'auto_stories',
  },
  READ: {
    label: 'Lido',
    color: 'green-1',
    textColor: 'green-9',
    icon: 'check_circle_outline',
  },
  ABANDONED: {
    label: 'Abandonado',
    color: 'red-1',
    textColor: 'red-8',
    icon: 'cancel',
  },
  FAVORITED: {
    label: 'Favoritado',
    color: 'pink-1',
    textColor: 'pink-9',
    icon: 'favorite',
  }
};

export const LITERARY_GENRES = [
  'Romance',
  'Fantasia',
  'Romantasia',
  'Ficção Científica',
  'Suspense / Thriller',
  'Mistério',
  'Terror',
  'Aventura',
  'Clássicos',
  'Não-Ficção',
  'Drama',
  'Poesia',
  'Young Adult',
];

export const STORAGE_USER_KEY = 'cherry_library_user';
export const STORAGE_TOKEN_KEY = 'cherry_library_token';
export const MAX_SHELF_NAME_LENGTH = 50;
