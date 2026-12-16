import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '../boot/axios';
import { useBookStore } from './book-store';
import { type Book, MAX_SHELF_NAME_LENGTH } from '../utils/constants';

export interface Shelf {
  id: string;
  name: string;
  description?: string | undefined;
  bookIds: string[];
}

interface ApiShelf {
  id: string;
  name: string;
  description?: string | null;
  bookIds?: string[];
  books?: { id: string }[];
}

function mapApiShelfToFrontend(apiShelf: ApiShelf, fallbackBookIds: string[] = []): Shelf {
  const bookIds =
    apiShelf.bookIds ??
    (apiShelf.books ? apiShelf.books.map((b) => b.id) : fallbackBookIds);

  return {
    id: apiShelf.id,
    name: apiShelf.name,
    ...(apiShelf.description ? { description: apiShelf.description } : {}),
    bookIds,
  };
}

export const useShelfStore = defineStore('shelves', () => {
  const bookStore = useBookStore();

  const shelves = ref<Shelf[]>([]);
  const loading = ref(false);

  const shelvesWithCount = computed(() => {
    const existingBookIds = new Set(bookStore.books.map((b) => b.id));
    return shelves.value.map((shelf) => ({
      ...shelf,
      count: shelf.bookIds.filter((id) => existingBookIds.has(id)).length,
    }));
  });

  function getShelfById(id: string): Shelf | undefined {
    return shelves.value.find((shelf) => shelf.id === id);
  }

  function getBooksByShelfId(shelfId: string): Book[] {
    const shelf = getShelfById(shelfId);
    if (!shelf) return [];
    return bookStore.books.filter((book) => shelf.bookIds.includes(book.id));
  }

  function getShelvesForBook(bookId: string): Shelf[] {
    return shelves.value.filter((shelf) => shelf.bookIds.includes(bookId));
  }

  function isBookInShelf(shelfId: string, bookId: string): boolean {
    const shelf = getShelfById(shelfId);
    return shelf ? shelf.bookIds.includes(bookId) : false;
  }

  async function fetchShelves(): Promise<void> {
    loading.value = true;
    try {
      const { data } = await api.get<ApiShelf[]>('/shelves');
      shelves.value = data.map((shelf) => mapApiShelfToFrontend(shelf));
    } finally {
      loading.value = false;
    }
  }

  async function createShelf(data: {
    name: string;
    description?: string | undefined;
    bookIds?: string[];
  }): Promise<Shelf> {
    loading.value = true;
    try {
      const initialBookIds = data.bookIds ? [...data.bookIds] : [];
      const payload = {
        name: data.name.trim().slice(0, MAX_SHELF_NAME_LENGTH),
        ...(data.description?.trim() ? { description: data.description.trim() } : {}),
        ...(initialBookIds.length > 0 ? { bookIds: initialBookIds } : {}),
      };

      const { data: created } = await api.post<ApiShelf>('/shelves', payload);
      const newShelf = mapApiShelfToFrontend(created, initialBookIds);
      shelves.value.push(newShelf);
      return newShelf;
    } finally {
      loading.value = false;
    }
  }

  async function updateShelf(
    id: string,
    data: { name: string; description?: string | undefined },
  ): Promise<void> {
    const existingShelf = getShelfById(id);
    if (!existingShelf) return;

    loading.value = true;
    try {
      const trimmedDescription = data.description?.trim();
      const payload = {
        name: data.name.trim().slice(0, MAX_SHELF_NAME_LENGTH),
        description: trimmedDescription || null,
      };

      const { data: updated } = await api.patch<ApiShelf>(`/shelves/${id}`, payload);
      const mapped = mapApiShelfToFrontend(updated, existingShelf.bookIds);

      const index = shelves.value.findIndex((s) => s.id === id);
      if (index !== -1) {
        shelves.value[index] = mapped;
      }
    } finally {
      loading.value = false;
    }
  }

  async function deleteShelf(id: string): Promise<void> {
    loading.value = true;
    try {
      await api.delete(`/shelves/${id}`);
      shelves.value = shelves.value.filter((shelf) => shelf.id !== id);
    } finally {
      loading.value = false;
    }
  }

  async function addBookToShelf(shelfId: string, bookId: string): Promise<void> {
    const shelf = getShelfById(shelfId);
    if (!shelf || shelf.bookIds.includes(bookId)) return;

    const nextBookIds = [...shelf.bookIds, bookId];
    const { data: updated } = await api.patch<ApiShelf>(`/shelves/${shelfId}`, {
      name: shelf.name,
      bookIds: nextBookIds,
    });

    shelf.bookIds = mapApiShelfToFrontend(updated, nextBookIds).bookIds;
  }

  async function removeBookFromShelf(shelfId: string, bookId: string): Promise<void> {
    const shelf = getShelfById(shelfId);
    if (!shelf) return;

    const nextBookIds = shelf.bookIds.filter((id) => id !== bookId);
    const { data: updated } = await api.patch<ApiShelf>(`/shelves/${shelfId}`, {
      name: shelf.name,
      bookIds: nextBookIds,
    });

    shelf.bookIds = mapApiShelfToFrontend(updated, nextBookIds).bookIds;
  }

  async function toggleBookInShelf(shelfId: string, bookId: string): Promise<void> {
    if (isBookInShelf(shelfId, bookId)) {
      await removeBookFromShelf(shelfId, bookId);
    } else {
      await addBookToShelf(shelfId, bookId);
    }
  }

  return {
    shelves,
    loading,
    shelvesWithCount,
    getShelfById,
    getBooksByShelfId,
    getShelvesForBook,
    isBookInShelf,
    fetchShelves,
    createShelf,
    updateShelf,
    deleteShelf,
    addBookToShelf,
    removeBookFromShelf,
    toggleBookInShelf,
  };
});
