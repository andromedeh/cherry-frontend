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

    <!-- Estado de Carregamento Inicial -->
    <div
      v-if="bookStore.loading && books.length === 0"
      class="cherry-card q-pa-xl flex flex-center column text-center"
    >
      <q-spinner-dots color="primary" size="42px" class="q-mb-sm" />
      <div class="text-body2 text-grey-7">Carregando sua biblioteca...</div>
    </div>

    <!-- Estado Vazio -->
    <div
      v-else-if="filteredBooks.length === 0"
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

    <!-- Modal de adicionar/remover o livro das estantes -->
    <q-dialog v-model="isManageShelvesModalOpen">
      <q-card class="cherry-card q-pa-md" style="width: 100%; max-width: 520px">
        <q-card-section class="row items-start justify-between no-wrap q-pb-sm">
          <div class="col q-pr-sm" style="min-width: 0">
            <div class="font-serif text-h5 text-weight-bold text-primary">Estantes do livro</div>
            <div class="text-caption text-grey-7">
              Escolha as estantes que devem conter
              <strong>{{ selectedBook?.title }}</strong>
            </div>
          </div>
          <q-btn flat round dense icon="close" color="grey-7" v-close-popup />
        </q-card-section>

        <q-card-section class="q-pt-xs">
          <q-list
            v-if="shelfStore.shelves.length > 0"
            bordered
            separator
            class="rounded-borders bg-white"
            style="max-height: 340px; overflow-y: auto; border-color: var(--cherry-border)"
          >
            <q-item
              v-for="shelf in shelfStore.shelves"
              :key="shelf.id"
              tag="label"
              clickable
              v-ripple
            >
              <q-item-section side>
                <q-checkbox
                  :model-value="
                    selectedBook ? shelfStore.isBookInShelf(shelf.id, selectedBook.id) : false
                  "
                  :disable="togglingShelfId !== null"
                  color="primary"
                  @update:model-value="handleToggleBookInShelf(shelf.id)"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">{{ shelf.name }}</q-item-label>
                <q-item-label v-if="shelf.description" caption>
                  {{ shelf.description }}
                </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>

          <div v-else class="q-pa-md text-center text-body2 text-grey-7">
            Você ainda não criou nenhuma estante.
          </div>
        </q-card-section>

        <q-card-actions align="center" class="q-pt-sm" style="gap: 10px">
          <q-btn
            flat
            rounded
            dense
            icon="arrow_back"
            color="negative"
            label="Voltar"
            @click="handleBackToDetails"
          />
          <q-btn
            unelevated
            rounded
            color="primary"
            label="Concluir"
            class="q-px-xl"
            v-close-popup
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Modal de Confirmação de Exclusão -->
    <q-dialog v-model="isDeleteModalOpen">
      <q-card class="cherry-card q-pa-sm" style="max-width: 450px">
        <q-card-section>
          <div class="font-serif text-h6 text-weight-bold text-dark text-center">Excluir livro?</div>
          <div class="text-body2 text-grey-7 q-mt-xs text-center">
            Tem certeza que deseja remover <strong>{{ bookToDelete?.title }}</strong> da sua biblioteca?
          </div>
        </q-card-section>
        <q-card-actions align="center">
          <q-btn
            flat
            rounded
            label="Cancelar"
            color="grey-7"
            :disable="deleting"
            v-close-popup
            style="min-width: 100px;"
          />
          <q-btn
            unelevated
            rounded
            label="Excluir"
            color="negative"
            :loading="deleting"
            @click="executeDeleteBook"
            style="min-width: 100px;"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useQuasar } from 'quasar';
import { isAxiosError } from 'axios';
import { useBookStore } from '../stores/book-store';
import { useShelfStore } from '../stores/shelf-store';
import { type Book } from '../utils/constants';
import ViewToggle from '../components/common/ViewToggle.vue';
import FilterBar from '../components/common/FilterBar.vue';
import BookCard from '../components/books/BookCard.vue';
import BookRowItem from '../components/books/BookRowItem.vue';
import BookFormModal from '../components/books/BookFormModal.vue';
import BookDetailsModal from '../components/books/BookDetailsModal.vue';

const $q = useQuasar();
const bookStore = useBookStore();
const shelfStore = useShelfStore();
const { books, viewMode, filters, filteredBooks } = storeToRefs(bookStore);

// Modais
const isFormModalOpen = ref(false);
const bookToEdit = ref<Book | null>(null);

const isDetailsModalOpen = ref(false);
const selectedBook = ref<Book | null>(null);

const isManageShelvesModalOpen = ref(false);
const togglingShelfId = ref<string | null>(null);

const isDeleteModalOpen = ref(false);
const bookToDelete = ref<Book | null>(null);
const deleting = ref(false);

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message[0];
    if (typeof message === 'string') return message;
  }
  return fallback;
}

onMounted(async () => {
  if (books.value.length === 0) {
    try {
      await bookStore.fetchBooks();
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: getErrorMessage(error, 'Não foi possível carregar os livros.'),
      });
    }
  }
});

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

async function handleSaveBook(bookData: Omit<Book, 'id'> & { id?: string }) {
  try {
    if (bookData.id) {
      const updated = await bookStore.updateBook(bookData.id, bookData);
      if (selectedBook.value?.id === updated.id) {
        selectedBook.value = updated;
      }
      $q.notify({
        type: 'positive',
        message: 'Livro atualizado com sucesso!',
      });
    } else {
      await bookStore.addBook(bookData);
      $q.notify({
        type: 'positive',
        message: 'Livro adicionado à biblioteca!',
      });
    }
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível salvar o livro.'),
    });
  }
}

function confirmDeleteBook(book: Book) {
  bookToDelete.value = book;
  isDeleteModalOpen.value = true;
}

async function executeDeleteBook() {
  if (!bookToDelete.value) return;
  deleting.value = true;
  try {
    const removedId = bookToDelete.value.id;
    await bookStore.deleteBook(removedId);
    await shelfStore.fetchShelves();

    isDeleteModalOpen.value = false;
    isDetailsModalOpen.value = false;
    bookToDelete.value = null;

    $q.notify({
      type: 'positive',
      message: 'Livro removido da biblioteca.',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível excluir o livro.'),
    });
  } finally {
    deleting.value = false;
  }
}

function handleManageShelves(book: Book) {
  selectedBook.value = book;
  isDetailsModalOpen.value = false;
  isManageShelvesModalOpen.value = true;
}

function handleBackToDetails() {
  isManageShelvesModalOpen.value = false;
  isDetailsModalOpen.value = true;
}

async function handleToggleBookInShelf(shelfId: string) {
  if (!selectedBook.value || togglingShelfId.value) return;

  const wasInShelf = shelfStore.isBookInShelf(shelfId, selectedBook.value.id);
  togglingShelfId.value = shelfId;
  try {
    await shelfStore.toggleBookInShelf(shelfId, selectedBook.value.id);
    $q.notify({
      type: 'positive',
      message: wasInShelf ? 'Livro removido da estante.' : 'Livro adicionado à estante.',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível atualizar a estante.'),
    });
  } finally {
    togglingShelfId.value = null;
  }
}
</script>
