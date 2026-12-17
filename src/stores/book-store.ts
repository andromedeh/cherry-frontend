import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '../boot/axios';
import { type Book, type ReadingStatus } from '../utils/constants';

interface ApiBook {
  id: string;
  title: string;
  author: string;
  coverUrl?: string | null;
  synopsis?: string | null;
  pages?: number | null;
  currentPage?: number | null;
  rating?: number | null;
  status: ReadingStatus;
  genres?: string[];
  notes?: string | null;
  startDate?: string | null;
  finishDate?: string | null;
  shelves?: { id: string }[];
}

function formatDateForInput(dateValue?: string | null): string | undefined {
  if (!dateValue) return undefined;
  return dateValue.slice(0, 10);
}

function formatDateForApi(dateValue?: string, isUpdate = false): string | null | undefined {
  if (!dateValue || !dateValue.trim()) {
    return isUpdate ? null : undefined;
  }
  return new Date(`${dateValue.slice(0, 10)}T00:00:00.000Z`).toISOString();
}
function mapApiBookToFrontend(apiBook: ApiBook): Book {
  const startDate = formatDateForInput(apiBook.startDate);
  const finishDate = formatDateForInput(apiBook.finishDate);

  return {
    id: apiBook.id,
    title: apiBook.title,
    author: apiBook.author,
    rating: Number(apiBook.rating ?? 0),
    status: apiBook.status,
    genres: apiBook.genres ?? [],
    ...(apiBook.coverUrl ? { coverUrl: apiBook.coverUrl } : {}),
    ...(apiBook.synopsis ? { synopsis: apiBook.synopsis } : {}),
    ...(apiBook.pages !== null && apiBook.pages !== undefined ? { pages: apiBook.pages } : {}),
    ...(apiBook.currentPage !== null && apiBook.currentPage !== undefined
      ? { currentPage: apiBook.currentPage }
      : {}),
    ...(apiBook.notes ? { notes: apiBook.notes } : {}),
    ...(startDate ? { startDate } : {}),
    ...(finishDate ? { finishDate } : {}),
    ...(apiBook.shelves ? { shelfIds: apiBook.shelves.map((s) => s.id) } : {}),
  };
}

function mapFrontendBookToPayload(
  bookData: Partial<Omit<Book, 'id'>>,
  isUpdate = false,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};

  if (bookData.title !== undefined) payload.title = bookData.title.trim();
  if (bookData.author !== undefined) payload.author = bookData.author.trim();
  if (bookData.status !== undefined) payload.readingStatus = bookData.status;
  if (bookData.genres !== undefined) payload.genres = bookData.genres;
  if (bookData.shelfIds !== undefined) payload.shelfIds = bookData.shelfIds;

  if (bookData.coverUrl !== undefined) {
    payload.coverUrl = bookData.coverUrl.trim() || (isUpdate ? null : undefined);
  }
  if (bookData.synopsis !== undefined) {
    payload.synopsis = bookData.synopsis.trim() || (isUpdate ? null : undefined);
  }
  if (bookData.notes !== undefined) {
    payload.notes = bookData.notes.trim() || (isUpdate ? null : undefined);
  }
  if (bookData.pages !== undefined) {
    payload.pages = Number.isFinite(bookData.pages) ? bookData.pages : isUpdate ? null : undefined;
  }
  if (bookData.currentPage !== undefined) {
    payload.currentPage = Number.isFinite(bookData.currentPage) ? bookData.currentPage : 0;
  }
  if (bookData.rating !== undefined) {
    payload.rating = Number.isFinite(bookData.rating) ? bookData.rating : 0;
  }
  if (bookData.startDate !== undefined) {
    payload.startDate = formatDateForApi(bookData.startDate, isUpdate);
  }
  if (bookData.finishDate !== undefined) {
    payload.finishDate = formatDateForApi(bookData.finishDate, isUpdate);
  }

  return payload;
}

export const useBookStore = defineStore('books', () => {
  const viewMode = ref<'grid' | 'list'>('grid');
  const loading = ref(false);

  const filters = ref<{
    search: string;
    status: ReadingStatus | null;
    genre: string | null;
    rating: number;
  }>({
    search: '',
    status: null,
    genre: null,
    rating: 0,
  });

  const books = ref<Book[]>([]);

  // Getters
  const filteredBooks = computed(() => {
    return books.value.filter((book) => {
      const query = filters.value.search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);

      const matchesStatus = !filters.value.status || book.status === filters.value.status;

      const matchesGenre =
        !filters.value.genre || book.genres.includes(filters.value.genre);

      const matchesRating = filters.value.rating === 0 || book.rating === filters.value.rating;

      return matchesSearch && matchesStatus && matchesGenre && matchesRating;
    });
  });

  // Actions
  async function fetchBooks(): Promise<void> {
    loading.value = true;
    try {
      const { data } = await api.get<ApiBook[]>('/books');
      books.value = data.map(mapApiBookToFrontend);
    } finally {
      loading.value = false;
    }
  }

  async function addBook(bookData: Omit<Book, 'id'>): Promise<Book> {
    loading.value = true;
    try {
      const payload = mapFrontendBookToPayload(bookData, false);
      const { data } = await api.post<ApiBook>('/books', payload);
      const createdBook = mapApiBookToFrontend(data);
      books.value.unshift(createdBook);
      return createdBook;
    } finally {
      loading.value = false;
    }
  }

  async function updateBook(id: string, bookData: Partial<Omit<Book, 'id'>>): Promise<Book> {
    loading.value = true;
    try {
      const payload = mapFrontendBookToPayload(bookData, true);
      const { data } = await api.patch<ApiBook>(`/books/${id}`, payload);
      const updatedBook = mapApiBookToFrontend(data);

      const index = books.value.findIndex((b) => b.id === id);
      if (index !== -1) {
        books.value[index] = updatedBook;
      }

      return updatedBook;
    } finally {
      loading.value = false;
    }
  }

  async function deleteBook(id: string): Promise<void> {
    loading.value = true;
    try {
      await api.delete(`/books/${id}`);
      books.value = books.value.filter((b) => b.id !== id);
    } finally {
      loading.value = false;
    }
  }

  function resetFilters() {
    filters.value = {
      search: '',
      status: null,
      genre: null,
      rating: 0,
    };
  }

  return {
    books,
    loading,
    viewMode,
    filters,
    filteredBooks,
    fetchBooks,
    addBook,
    updateBook,
    deleteBook,
    resetFilters,
  };
});
