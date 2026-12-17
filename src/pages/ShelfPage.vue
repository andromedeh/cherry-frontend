<template>
  <q-page class="q-pa-md q-pa-lg-xl" style="max-width: 1280px; margin: 32px auto">
    <!-- Estado de Carregamento -->
    <div
      v-if="shelfStore.loading && !currentShelf"
      class="cherry-card q-pa-xl flex flex-center column text-center"
      style="max-width: 440px; margin: 10% auto"
    >
      <q-spinner-dots color="primary" size="42px" class="q-mb-sm" />
      <div class="text-body2 text-grey-7">Carregando estante...</div>
    </div>

    <!-- Estado caso o ID da estante não exista -->
    <div
      v-else-if="!currentShelf"
      class="cherry-card q-pa-xl flex flex-center column text-center"
      style="max-width: 440px; margin: 10% auto"
    >
      <q-icon name="bookmark_border" size="48px" color="secondary" class="q-mb-md" />
      <div class="font-serif text-h5 text-weight-bold text-dark q-mb-xs">
        Estante não encontrada
      </div>
      <div class="text-body2 text-grey-7 q-mb-md" style="max-width: 250px">
        Essa estante pode ter sido removida ou o endereço está incorreto.
      </div>
      <q-btn
        unelevated
        rounded
        color="primary"
        icon="arrow_back"
        label="Minha Biblioteca"
        :to="{ name: 'library' }"
      />
    </div>

    <!-- Conteúdo da Estante -->
    <template v-else>
      <!-- Cabeçalho -->
      <div class="row items-start justify-between q-col-gutter-md q-mb-lg">
        <div class="col-12 col-md">
          <div class="row items-center q-gutter-x-xs q-mb-sm">
            <q-btn
              flat
              dense
              no-caps
              size="sm"
              color="primary"
              icon="arrow_back"
              label="Minha Biblioteca"
              :to="{ name: 'library' }"
            />
          </div>

          <div class="row items-center q-gutter-x-sm">
            <div class="font-serif text-h4 text-weight-bold text-dark">
              {{ currentShelf.name }}
            </div>
            <q-badge color="secondary" text-color="dark" rounded class="q-px-sm py-xs">
              {{ shelfBooks.length }} {{ shelfBooks.length === 1 ? 'livro' : 'livros' }}
            </q-badge>
          </div>

          <div v-if="currentShelf.description" class="text-body2 text-grey-7 q-mt-xs">
            {{ currentShelf.description }}
          </div>
        </div>

        <!-- Ações da Estante -->
        <div class="col-12 col-md-auto row items-center q-gutter-sm">
          <ViewToggle v-model="viewMode" />

          <q-btn
            unelevated
            rounded
            color="primary"
            icon="playlist_add"
            label="Gerenciar Livros"
            class="q-px-md"
            @click="openManageBooksModal"
          />

          <q-btn
            outline
            round
            dense
            color="grey-7"
            icon="more_vert"
          >
            <q-menu auto-close class="cherry-card">
              <q-list style="min-width: 170px">
                <q-item clickable @click="openEditShelfModal">
                  <q-item-section avatar style="min-width: 32px">
                    <q-icon name="edit" size="18px" color="primary" />
                  </q-item-section>
                  <q-item-section>Editar estante</q-item-section>
                </q-item>
                <q-separator />

                <q-item clickable class="text-negative" @click="isDeleteShelfModalOpen = true">
                  <q-item-section avatar style="min-width: 32px">
                    <q-icon name="delete_outline" size="18px" color="negative" />
                  </q-item-section>
                  <q-item-section>Excluir estante</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
      </div>

      <!-- Barra de Filtros dentro da Estante -->
      <FilterBar
        v-model:search="filters.search"
        v-model:status="filters.status"
        v-model:genre="filters.genre"
        v-model:rating="filters.rating"
        :total-filtered="filteredShelfBooks.length"
        @clear="resetFilters"
      />

      <!-- Estado Vazio -->
      <div
        v-if="filteredShelfBooks.length === 0"
        class="cherry-card q-pa-xl flex flex-center column text-center"
      >
        <q-icon name="bookmarks" size="48px" color="secondary" class="q-mb-md" />
        <div class="font-serif text-h5 text-weight-bold text-dark q-mb-xs">
          {{ shelfBooks.length === 0 ? 'Esta estante ainda está vazia' : 'Nenhum livro encontrado' }}
        </div>
        <div class="text-body2 text-grey-7 q-mb-md" style="max-width: 400px">
          {{
            shelfBooks.length === 0
              ? 'Selecione livros da sua biblioteca para organizar nesta estante.'
              : 'Nenhum livro corresponde aos filtros selecionados.'
          }}
        </div>
        <q-btn
          v-if="shelfBooks.length === 0"
          unelevated
          rounded
          color="primary"
          icon="playlist_add"
          label="Escolher livros da biblioteca"
          @click="openManageBooksModal"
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
          v-for="book in filteredShelfBooks"
          :key="book.id"
          class="col-6 col-sm-4 col-md-3 col-lg-2 relative-position shelf-book-wrapper"
        >
          <BookCard :book="book" @select="openDetailsModal" />

          <!-- Botão rápido para remover da estante -->
          <q-btn
            round
            dense
            size="xs"
            color="white"
            text-color="negative"
            icon="bookmark_remove"
            class="remove-shelf-btn shadow-2"
            @click.stop="confirmRemoveBookFromShelf(book)"
          >
            <q-tooltip>Remover desta estante</q-tooltip>
          </q-btn>
        </div>
      </div>

      <!-- Visualização em Linha (Lista Detalhada) -->
      <div v-else class="column q-gutter-y-md">
        <BookRowItem
          v-for="book in filteredShelfBooks"
          :key="book.id"
          :book="book"
          @select="openDetailsModal"
          @edit="openEditBookModal"
          @delete="confirmRemoveBookFromShelf"
        />
      </div>
    </template>

    <!-- Modal: Selecionar Livros da Biblioteca para esta Estante -->
    <q-dialog v-model="isManageBooksModalOpen">
      <q-card class="cherry-card q-pa-md" style="width: 100%; max-width: 520px">
        <q-card-section class="row items-start justify-between no-wrap q-pb-sm">
          <div class="col q-pr-sm" style="min-width: 0">
            <div class="font-serif text-h5 text-weight-bold text-primary">
              Livros na Estante
            </div>
            <div
              class="text-caption text-grey-7"
              style="overflow-wrap: break-word; word-break: break-word"
            >
              Marque os livros da sua biblioteca que pertencem a
              <strong>{{ currentShelf?.name }}</strong>
            </div>
          </div>
          <q-btn flat round dense icon="close" color="grey-7" class="col-auto" v-close-popup />
        </q-card-section>

        <q-card-section class="q-pt-xs">
          <q-input
            v-model="librarySearchTerm"
            outlined
            dense
            rounded
            clearable
            placeholder="Filtrar livros da sua biblioteca..."
            class="q-mb-md"
          >
            <template #prepend>
              <q-icon name="search" color="primary" />
            </template>
          </q-input>

          <q-list
            bordered
            separator
            class="rounded-borders bg-white"
            style="max-height: 340px; overflow-y: auto; border-color: var(--cherry-border)"
          >
            <q-item
              v-for="book in selectableLibraryBooks"
              :key="book.id"
              tag="label"
              clickable
              v-ripple
            >
              <q-item-section side>
                <q-checkbox
                  :model-value="shelfStore.isBookInShelf(shelfId, book.id)"
                  :disable="togglingBookId === book.id"
                  color="primary"
                  @update:model-value="handleToggleBookInShelf(book.id)"
                />
              </q-item-section>

              <q-item-section avatar>
                <q-img
                  v-if="book.coverUrl"
                  :src="book.coverUrl"
                  width="32px"
                  height="46px"
                  fit="cover"
                  class="rounded-borders"
                />
                <q-icon v-else name="auto_stories" color="primary" />
              </q-item-section>

              <q-item-section>
                <q-item-label class="text-weight-medium">{{ book.title }}</q-item-label>
                <q-item-label caption>{{ book.author }}</q-item-label>
              </q-item-section>
            </q-item>

            <div
              v-if="selectableLibraryBooks.length === 0"
              class="q-pa-md text-center text-caption text-grey-6"
            >
              Nenhum livro encontrado na biblioteca.
            </div>
          </q-list>
        </q-card-section>

        <q-card-actions align="center" class="q-pt-sm">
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

    <!-- Modal: Editar Nome/Descrição da Estante -->
    <q-dialog v-model="isEditShelfModalOpen">
      <q-card class="cherry-card q-pa-md" style="width: 100%; max-width: 420px">
        <q-card-section class="row items-center justify-between q-pb-sm">
          <div class="font-serif text-h5 text-weight-bold text-primary">Editar Estante</div>
          <q-btn flat round dense icon="close" color="grey-7" v-close-popup />
        </q-card-section>

        <q-card-section class="column q-gutter-y-md">
          <q-input
            v-model="editShelfForm.name"
            outlined
            dense
            maxlength="50"
            counter
            label="Nome da estante *"
          />
          <q-input
            v-model="editShelfForm.description"
            outlined
            dense
            type="textarea"
            rows="2"
            label="Descrição (opcional)"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat rounded label="Cancelar" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            rounded
            color="primary"
            label="Salvar"
            :loading="savingShelf"
            :disable="!editShelfForm.name.trim()"
            @click="saveShelfChanges"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Modal: Remover Livro da Estante -->
    <q-dialog v-model="isRemoveBookModalOpen">
      <q-card class="cherry-card q-pa-sm" style="max-width: 450px">
        <q-card-section>
          <div class="font-serif text-h6 text-weight-bold text-dark text-center">Remover da estante?</div>
          <div class="text-body2 text-grey-7 q-mt-xs text-center">
            Remover <strong>{{ bookToRemove?.title }}</strong> de <strong>{{ currentShelf?.name }}</strong>?
            O livro continuará salvo na sua biblioteca principal.
          </div>
        </q-card-section>
        <q-card-actions align="center">
          <q-btn flat rounded label="Cancelar" color="grey-7" :disable="removingBook" v-close-popup />
          <q-btn
            unelevated
            rounded
            label="Remover"
            color="negative"
            :loading="removingBook"
            @click="executeRemoveBookFromShelf"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Modal: Excluir Estante -->
    <q-dialog v-model="isDeleteShelfModalOpen">
      <q-card class="cherry-card q-pa-sm" style="max-width: 450px;">
        <q-card-section align="center">
          <div class="font-serif text-h6 text-weight-bold text-dark text-center">Excluir estante?</div>
          <div class="text-body2 text-grey-7 q-mt-xs">
            Tem certeza que deseja excluir a estante <strong>{{ currentShelf?.name }}</strong>?
            Seus livros não serão apagados da biblioteca.
          </div>
        </q-card-section>
        <q-card-actions align="center">
          <q-btn
            flat
            rounded
            label="Cancelar"
            color="grey-7"
            :disable="deletingShelf"
            v-close-popup
            style="min-width: 100px;"
            />
          <q-btn
            unelevated
            rounded
            label="Excluir"
            color="negative"
            :loading="deletingShelf"
            @click="executeDeleteShelf"
            style="min-width: 100px;"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <BookDetailsModal
      v-model="isDetailsModalOpen"
      :book="selectedBook"
      @edit="openEditFromDetails"
      @delete="confirmRemoveBookFromShelf"
      @manage-shelves="openManageBooksModal"
    />

    <BookFormModal
      v-model="isBookFormModalOpen"
      :book-to-edit="bookToEdit"
      @save="handleSaveBook"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useQuasar } from 'quasar';
import { isAxiosError } from 'axios';
import { useBookStore } from '../stores/book-store';
import { useShelfStore } from '../stores/shelf-store';
import { type Book, type ReadingStatus } from '../utils/constants';
import ViewToggle from '../components/common/ViewToggle.vue';
import FilterBar from '../components/common/FilterBar.vue';
import BookCard from '../components/books/BookCard.vue';
import BookRowItem from '../components/books/BookRowItem.vue';
import BookDetailsModal from '../components/books/BookDetailsModal.vue';
import BookFormModal from '../components/books/BookFormModal.vue';

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const bookStore = useBookStore();
const shelfStore = useShelfStore();

const { books: allLibraryBooks, viewMode } = storeToRefs(bookStore);

const shelfId = computed(() => String(route.params.id ?? ''));
const currentShelf = computed(() => shelfStore.getShelfById(shelfId.value));
const shelfBooks = computed(() => shelfStore.getBooksByShelfId(shelfId.value));

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message[0];
    if (typeof message === 'string') return message;
  }
  return fallback;
}

// Filtros locais desta estante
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

const filteredShelfBooks = computed(() => {
  return shelfBooks.value.filter((book) => {
    const query = filters.value.search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query);

    const matchesStatus = !filters.value.status || book.status === filters.value.status;
    const matchesGenre = !filters.value.genre || book.genres.includes(filters.value.genre);
    const matchesRating = filters.value.rating === 0 || book.rating === filters.value.rating;

    return matchesSearch && matchesStatus && matchesGenre && matchesRating;
  });
});

function resetFilters() {
  filters.value = {
    search: '',
    status: null,
    genre: null,
    rating: 0,
  };
}

watch(shelfId, () => {
  resetFilters();
});

// Modal de selecionar livros da biblioteca
const isManageBooksModalOpen = ref(false);
const librarySearchTerm = ref('');
const togglingBookId = ref<string | null>(null);

const selectableLibraryBooks = computed(() => {
  const query = librarySearchTerm.value.trim().toLowerCase();
  if (!query) return allLibraryBooks.value;
  return allLibraryBooks.value.filter(
    (book) =>
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query),
  );
});

function openManageBooksModal() {
  librarySearchTerm.value = '';
  isDetailsModalOpen.value = false;
  isManageBooksModalOpen.value = true;
}

async function handleToggleBookInShelf(bookId: string) {
  if (togglingBookId.value) return;
  togglingBookId.value = bookId;
  try {
    await shelfStore.toggleBookInShelf(shelfId.value, bookId);
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível atualizar os livros da estante.'),
    });
  } finally {
    togglingBookId.value = null;
  }
}

// Modal de editar estante
const isEditShelfModalOpen = ref(false);
const savingShelf = ref(false);
const editShelfForm = ref({
  name: '',
  description: '',
});

function openEditShelfModal() {
  if (!currentShelf.value) return;
  editShelfForm.value = {
    name: currentShelf.value.name,
    description: currentShelf.value.description ?? '',
  };
  isEditShelfModalOpen.value = true;
}

async function saveShelfChanges() {
  if (!currentShelf.value || !editShelfForm.value.name.trim()) return;
  savingShelf.value = true;
  try {
    await shelfStore.updateShelf(currentShelf.value.id, {
      name: editShelfForm.value.name,
      description: editShelfForm.value.description || undefined,
    });
    isEditShelfModalOpen.value = false;
    $q.notify({
      type: 'positive',
      message: 'Estante atualizada com sucesso!',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível atualizar a estante.'),
    });
  } finally {
    savingShelf.value = false;
  }
}

// Modal de remover livro apenas desta estante
const isRemoveBookModalOpen = ref(false);
const bookToRemove = ref<Book | null>(null);
const removingBook = ref(false);

function confirmRemoveBookFromShelf(book: Book) {
  bookToRemove.value = book;
  isRemoveBookModalOpen.value = true;
}

async function executeRemoveBookFromShelf() {
  if (!bookToRemove.value) return;
  removingBook.value = true;
  try {
    await shelfStore.removeBookFromShelf(shelfId.value, bookToRemove.value.id);
    isRemoveBookModalOpen.value = false;
    isDetailsModalOpen.value = false;
    bookToRemove.value = null;
    $q.notify({
      type: 'positive',
      message: 'Livro removido da estante.',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível remover o livro da estante.'),
    });
  } finally {
    removingBook.value = false;
  }
}

// Modal de excluir a estante inteira
const isDeleteShelfModalOpen = ref(false);
const deletingShelf = ref(false);

async function executeDeleteShelf() {
  if (!currentShelf.value) return;
  deletingShelf.value = true;
  try {
    await shelfStore.deleteShelf(currentShelf.value.id);
    isDeleteShelfModalOpen.value = false;
    $q.notify({
      type: 'positive',
      message: 'Estante excluída com sucesso.',
    });
    await router.push({ name: 'library' });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível excluir a estante.'),
    });
  } finally {
    deletingShelf.value = false;
  }
}

// Modais de detalhes e edição do livro
const isDetailsModalOpen = ref(false);
const selectedBook = ref<Book | null>(null);

const isBookFormModalOpen = ref(false);
const bookToEdit = ref<Book | null>(null);

function openDetailsModal(book: Book) {
  selectedBook.value = book;
  isDetailsModalOpen.value = true;
}

function openEditBookModal(book: Book) {
  bookToEdit.value = book;
  isBookFormModalOpen.value = true;
}

function openEditFromDetails(book: Book) {
  isDetailsModalOpen.value = false;
  openEditBookModal(book);
}

async function handleSaveBook(bookData: Omit<Book, 'id'> & { id?: string }) {
  if (!bookData.id) return;
  try {
    const updated = await bookStore.updateBook(bookData.id, bookData);
    if (selectedBook.value?.id === updated.id) {
      selectedBook.value = updated;
    }
    $q.notify({
      type: 'positive',
      message: 'Livro atualizado com sucesso!',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível atualizar o livro.'),
    });
  }
}
</script>

<style scoped lang="scss">
.shelf-book-wrapper {
  .remove-shelf-btn {
    position: absolute;
    top: 24px;
    left: 24px;
    opacity: 0;
    transition: opacity 0.2s ease;
    z-index: 2;
  }

  &:hover .remove-shelf-btn {
    opacity: 1;
  }
}
</style>
