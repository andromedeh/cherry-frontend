<template>
  <q-page class="q-pa-md q-pa-lg-xl" style="max-width: 1280px; margin: 32px auto">
    <div class="row items-center justify-between q-col-gutter-md q-mb-lg">
      <div class="col-12 col-sm-auto">
        <div class="font-serif text-h4 text-weight-bold text-dark">
          Minha Biblioteca
        </div>
        <div class="text-body2 text-grey-7">
          {{ books.length }} {{ books.length === 1 ? 'livro cadastrado' : 'livros cadastrados' }} na sua coleção
        </div>
      </div>

      <div class="col-12 col-sm-auto row items-center q-gutter-sm">
        <ViewToggle v-model="viewMode" />

        <q-btn
          unelevated
          rounded
          color="primary"
          icon="add"
          label="Adicionar Livro"
          class="q-px-md"
          @click="openCreateModal"
        />
      </div>
    </div>

    <!-- Barra de Filtros -->
    <FilterBar
      v-model:search="filters.search"
      v-model:status="filters.status"
      v-model:genre="filters.genre"
      v-model:min-rating="filters.minRating"
      :total-filtered="filteredBooks.length"
      @clear="resetFilters"
    />

    <div
      v-if="filteredBooks.length === 0"
      class="cherry-card q-pa-xl flex flex-center column text-center"
    >
      <q-icon name="auto_stories" size="48px" color="secondary" class="q-mb-md" />
      <div class="font-serif text-h5 text-weight-bold text-dark q-mb-xs">
        {{ books.length === 0 ? 'Sua estante ainda está vazia' : 'Nenhum livro encontrado' }}
      </div>
      <div class="text-body2 text-grey-7 q-mb-md" style="max-width: 380px">
        {{
          books.length === 0
            ? 'Comece adicionando sua leitura atual ou busque pelo título para preencher os dados automaticamente.'
            : 'Tente ajustar os filtros ou limpar a busca para ver todos os seus livros.'
        }}
      </div>
      <q-btn
        v-if="books.length === 0"
        unelevated
        rounded
        color="primary"
        icon="add"
        label="Adicionar primeiro livro"
        @click="openCreateModal"
      />
      <q-btn
        v-else
        outline
        rounded
        color="primary"
        label="Limpar filtros"
        @click="resetFilters"
      />
    </div>

    <!-- Visualização em Grade (Cards) -->
    <div v-else-if="viewMode === 'grid'" class="row q-col-gutter-md">
      <div
        v-for="book in filteredBooks"
        :key="book.id"
        class="col-6 col-sm-4 col-md-3 col-lg-2"
      >
        <BookCard :book="book" @select="openDetailsModal" />
      </div>
    </div>

    <!-- Visualização em Linha (Lista Detalhada) -->
    <div v-else class="column q-gutter-y-md">
      <BookRowItem
        v-for="book in filteredBooks"
        :key="book.id"
        :book="book"
        @select="openDetailsModal"
        @edit="openEditModal"
        @delete="confirmDeleteBook"
      />
    </div>

    <!-- Modal de Adicionar / Editar Livro -->
    <BookFormModal
      v-model="isFormModalOpen"
      :book-to-edit="bookToEdit"
      @save="handleSaveBook"
    />

    <!-- Modal de Detalhes do Livro -->
    <BookDetailsModal
      v-model="isDetailsModalOpen"
      :book="selectedBook"
      @edit="openEditFromDetails"
      @delete="confirmDeleteBook"
      @manage-shelves="handleManageShelves"
    />

    <!-- Modal de Confirmação de Exclusão -->
    <q-dialog v-model="isDeleteModalOpen">
      <q-card class="cherry-card q-pa-sm" style="min-width: 320px">
        <q-card-section>
          <div class="font-serif text-h6 text-weight-bold text-dark">Excluir livro?</div>
          <div class="text-body2 text-grey-7 q-mt-xs">
            Tem certeza que deseja remover <strong>{{ bookToDelete?.title }}</strong> da sua biblioteca?
          </div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat rounded label="Cancelar" color="grey-7" v-close-popup />
          <q-btn unelevated rounded label="Excluir" color="negative" @click="executeDeleteBook" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { type Book, type ReadingStatus } from '../utils/constants';
import ViewToggle from '../components/common/ViewToggle.vue';
import FilterBar from '../components/common/FilterBar.vue';
import BookCard from '../components/books/BookCard.vue';
import BookRowItem from '../components/books/BookRowItem.vue';
import BookFormModal from '../components/books/BookFormModal.vue';
import BookDetailsModal from '../components/books/BookDetailsModal.vue';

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

// Lista inicial de exemplo (depois será alimentada pela book-store do Pinia + NestJS)
const books = ref<Book[]>([
  {
    id: '1',
    title: 'Orgulho e Preconceito',
    author: 'Jane Austen',
    coverUrl: 'https://covers.openlibrary.org/b/id/8231990-L.jpg',
    synopsis: 'A história de Elizabeth Bennet e Mr. Darcy na Inglaterra rural do século XIX.',
    pages: 424,
    currentPage: 424,
    rating: 5,
    status: 'FAVORITED',
    genres: ['Romance de Época', 'Clássicos'],
    notes: 'Insensatamente apaixonado por você.',
    startDate: '2026-01-10',
    finishDate: '2026-01-28',
  },
  {
    id: '2',
    title: 'Os Sete Maridos de Evelyn Hugo',
    author: 'Taylor Jenkins Reid',
    coverUrl: 'https://covers.openlibrary.org/b/id/10523456-L.jpg',
    synopsis: 'Uma lendária estrela de Hollywood decide contar toda a verdade sobre sua vida glamorosa e escandalosa.',
    pages: 360,
    currentPage: 185,
    rating: 4,
    status: 'READING',
    genres: ['Romance'],
    startDate: '2026-11-15',
  },
  {
    id: '3',
    title: 'A Biblioteca da Meia-Noite',
    author: 'Matt Haig',
    coverUrl: 'https://covers.openlibrary.org/b/id/10389354-L.jpg',
    synopsis: 'Entre a vida e a morte existe uma biblioteca com infinitas possibilidades de vidas diferentes.',
    pages: 308,
    currentPage: 0,
    rating: 0,
    status: 'WANT_TO_READ',
    genres: ['Fantasia', 'Ficção Científica'],
  },
]);

// Modais
const isFormModalOpen = ref(false);
const bookToEdit = ref<Book | null>(null);

const isDetailsModalOpen = ref(false);
const selectedBook = ref<Book | null>(null);

const isDeleteModalOpen = ref(false);
const bookToDelete = ref<Book | null>(null);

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

function resetFilters() {
  filters.value = {
    search: '',
    status: null,
    genre: null,
    minRating: 0,
  };
}

function openCreateModal() {
  bookToEdit.value = null;
  isFormModalOpen.value = true;
}

function openEditModal(book: Book) {
  bookToEdit.value = book;
  isFormModalOpen.value = true;
}

function openDetailsModal(book: Book) {
  selectedBook.value = book;
  isDetailsModalOpen.value = true;
}

function openEditFromDetails(book: Book) {
  isDetailsModalOpen.value = false;
  openEditModal(book);
}

function handleSaveBook(bookData: Omit<Book, 'id'> & { id?: string }) {
  if (bookData.id) {
    const index = books.value.findIndex((b) => b.id === bookData.id);
    if (index !== -1) {
      books.value[index] = { ...bookData, id: bookData.id };
    }
  } else {
    books.value.unshift({
      ...bookData,
      id: String(Date.now()),
    });
  }
}

function confirmDeleteBook(book: Book) {
  bookToDelete.value = book;
  isDeleteModalOpen.value = true;
}

function executeDeleteBook() {
  if (!bookToDelete.value) return;
  books.value = books.value.filter((b) => b.id !== bookToDelete.value?.id);
  isDeleteModalOpen.value = false;
  isDetailsModalOpen.value = false;
  bookToDelete.value = null;
}

function handleManageShelves(book: Book) {
  // Será conectado ao modal de estantes no próximo passo
  console.log('Gerenciar estantes do livro:', book.title);
}
</script>
