import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useBookStore } from './book-store';
import { type Book } from '../utils/constants';
import { MAX_SHELF_NAME_LENGTH } from '../utils/constants';

export interface Shelf {
  id: string;
  name: string;
  description?: string | undefined;
  bookIds: string[];
}

export const useShelfStore = defineStore('shelves', () => {
  const bookStore = useBookStore();

  // Estantes iniciais vinculadas aos IDs dos livros cadastrados no book-store
  const shelves = ref<Shelf[]>([
    {
      id: '1',
      name: 'Favoritos',
      description: 'Leituras inesquecíveis.',
      bookIds: ['1', '2', '3'],
    },
    {
      id: '2',
      name: 'Terra-Média & Fantasia',
      description: 'Aventuras épicas e mundos mágicos.',
      bookIds: ['1', '3', '4', '5'],
    },
    {
      id: '3',
      name: 'Meta 2026',
      description: 'Livros planejados e lidos ao longo do ano.',
      bookIds: ['1', '4', '5'],
    },
  ]);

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

  function createShelf(data: { name: string; description?: string | undefined; bookIds?: string[] }): Shelf {
    const newShelf: Shelf = {
      id: String(Date.now()),
      name: data.name.trim().slice(0, MAX_SHELF_NAME_LENGTH),
      description: data.description?.trim() || undefined,
      bookIds: data.bookIds ? [...data.bookIds] : [],
    };
    shelves.value.push(newShelf);
    return newShelf;
  }

  function updateShelf(id: string, data: { name: string; description?: string | undefined }) {
    const shelf = getShelfById(id);
    if (!shelf) return;
    shelf.name = data.name.trim().slice(0, MAX_SHELF_NAME_LENGTH);
    shelf.description = data.description?.trim() || undefined;
  }

  function deleteShelf(id: string) {
    shelves.value = shelves.value.filter((shelf) => shelf.id !== id);
  }

  function addBookToShelf(shelfId: string, bookId: string) {
    const shelf = getShelfById(shelfId);
    if (!shelf || shelf.bookIds.includes(bookId)) return;
    shelf.bookIds.push(bookId);
  }

  function removeBookFromShelf(shelfId: string, bookId: string) {
    const shelf = getShelfById(shelfId);
    if (!shelf) return;
    shelf.bookIds = shelf.bookIds.filter((id) => id !== bookId);
  }

  function toggleBookInShelf(shelfId: string, bookId: string) {
    if (isBookInShelf(shelfId, bookId)) {
      removeBookFromShelf(shelfId, bookId);
    } else {
      addBookToShelf(shelfId, bookId);
    }
  }

  return {
    shelves,
    shelvesWithCount,
    getShelfById,
    getBooksByShelfId,
    getShelvesForBook,
    isBookInShelf,
    createShelf,
    updateShelf,
    deleteShelf,
    addBookToShelf,
    removeBookFromShelf,
    toggleBookInShelf,
  };
});
