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
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useBookStore } from '../stores/book-store';
import { type Book } from '../utils/constants';
import ViewToggle from '../components/common/ViewToggle.vue';
import FilterBar from '../components/common/FilterBar.vue';
import BookCard from '../components/books/BookCard.vue';
import BookRowItem from '../components/books/BookRowItem.vue';
import BookFormModal from '../components/books/BookFormModal.vue';
import BookDetailsModal from '../components/books/BookDetailsModal.vue';

const bookStore = useBookStore();
const { books, viewMode, filters, filteredBooks } = storeToRefs(bookStore);

// Modais
const isFormModalOpen = ref(false);
const bookToEdit = ref<Book | null>(null);

const isDetailsModalOpen = ref(false);
const selectedBook = ref<Book | null>(null);

const isDeleteModalOpen = ref(false);
const bookToDelete = ref<Book | null>(null);

function resetFilters() {
  bookStore.resetFilters();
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
    bookStore.updateBook(bookData.id, bookData);
    if (selectedBook.value?.id === bookData.id) {
      selectedBook.value = { ...bookData, id: bookData.id };
    }
  } else {
    bookStore.addBook(bookData);
  }
}

function confirmDeleteBook(book: Book) {
  bookToDelete.value = book;
  isDeleteModalOpen.value = true;
}

function executeDeleteBook() {
  if (!bookToDelete.value) return;
  bookStore.deleteBook(bookToDelete.value.id);
  isDeleteModalOpen.value = false;
  isDetailsModalOpen.value = false;
  bookToDelete.value = null;
}

function handleManageShelves(book: Book) {
  console.log('Gerenciar estantes do livro:', book.title);
}
</script>
