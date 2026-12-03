import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { type Book, type ReadingStatus } from '../utils/constants'

export const useBookStore = defineStore('books', () => {
  const viewMode = ref<'grid' | 'list'>('grid');

  const filters = ref<{
    search: string;
    status: ReadingStatus | null;
    genre: string | null;
    minRating: number;
  }>({
    search: '',
    status: null,
    genre: null,
    minRating: 0,
  });

  const books = ref<Book[]>([
    {
      id: '1',
      title: 'O Mar Sem Estrelas',
      author: 'Erin Morgenstern',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9788551005576-L.jpg',
      synopsis:
        'Zachary Ezra Rawlins encontra um livro misterioso na biblioteca da universidade que narra uma história de sua própria infância, levando-o a um mundo subterrâneo mágico.',
      pages: 480,
      currentPage: 480,
      rating: 5,
      status: 'READ',
      genres: ['Fantasia', 'Mistério'],
      notes: 'Cada porta leva a uma história diferente.',
      startDate: '2026-01-12',
      finishDate: '2026-02-03',
    },
    {
      id: '2',
      title: 'A Casa no Mar Cerúleo',
      author: 'TJ Klune',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9786555601329-L.jpg',
      synopsis:
        'Linus Baker, um assistente social metódico, é enviado para investigar um orfanato isolado onde vivem seis crianças extraordinárias e seu enigmático guardião, Arthur Parnassus.',
      pages: 384,
      currentPage: 384,
      rating: 5,
      status: 'READ',
      genres: ['Fantasia', 'Romance'],
      notes: 'Um abraço em forma de livro.',
      startDate: '2026-03-05',
      finishDate: '2026-03-19',
    },
    {
      id: '3',
      title: 'O Senhor dos Anéis: A Sociedade do Anel',
      author: 'J.R.R. Tolkien',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9788595084759-L.jpg',
      synopsis:
        'Em uma terra fantástica e única, um hobbit recebe de presente de seu tio um anel mágico e maligno que precisa ser destruído antes que caia nas mãos do Senhor do Escuro.',
      pages: 576,
      currentPage: 576,
      rating: 5,
      status: 'READ',
      genres: ['Fantasia', 'Clássicos'],
      startDate: '2026-05-01',
      finishDate: '2026-06-10',
    },
    {
      id: '4',
      title: 'O Senhor dos Anéis: As Duas Torres',
      author: 'J.R.R. Tolkien',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9788595084766-L.jpg',
      synopsis:
        'A Sociedade do Anel se dissolveu. Enquanto Frodo e Sam seguem rumo a Mordor guiados por Gollum, Aragorn, Legolas e Gimli atravessam Rohan para resgatar Merry e Pippin.',
      pages: 464,
      currentPage: 210,
      rating: 5,
      status: 'READING',
      genres: ['Fantasia', 'Clássicos'],
      startDate: '2026-11-18',
    },
    {
      id: '5',
      title: 'O Senhor dos Anéis: O Retorno do Rei',
      author: 'J.R.R. Tolkien',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9788595084773-L.jpg',
      synopsis:
        'O confronto final pela Terra-média se aproxima enquanto os exércitos de Sauron cercam Minas Tirith e Frodo chega aos limites da Montanha da Perdição.',
      pages: 528,
      currentPage: 0,
      rating: 0,
      status: 'WANT_TO_READ',
      genres: ['Fantasia', 'Clássicos'],
    },
  ]);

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

      const matchesRating = (book.rating || 0) >= filters.value.minRating;

      return matchesSearch && matchesStatus && matchesGenre && matchesRating;
    });
  });

  // Actions (futuramente farão requisições HTTP para o NestJS)
  function addBook(bookData: Omit<Book, 'id'>) {
    books.value.unshift({
      ...bookData,
      id: String(Date.now()),
    });
  }

  function updateBook(id: string, bookData: Omit<Book, 'id'>) {
    const index = books.value.findIndex((b) => b.id === id);
    if (index !== -1) {
      books.value[index] = { ...bookData, id };
    }
  }

  function deleteBook(id: string) {
    books.value = books.value.filter((b) => b.id !== id);
  }

  function resetFilters() {
    filters.value = {
      search: '',
      status: null,
      genre: null,
      minRating: 0,
    };
  }

  return {
    books,
    viewMode,
    filters,
    filteredBooks,
    addBook,
    updateBook,
    deleteBook,
    resetFilters,
  };
});
