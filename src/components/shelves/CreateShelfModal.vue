<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card class="cherry-card q-pa-md" style="width: 100%; max-width: 520px">
      <q-card-section class="row items-center justify-between q-pb-sm">
        <div>
          <div class="font-serif text-h5 text-weight-bold text-primary">
            Nova Estante
          </div>
          <div class="text-caption text-grey-7">
            Dê um nome para a lista e escolha os livros da sua biblioteca
          </div>
        </div>
        <q-btn flat round dense icon="close" color="grey-7" v-close-popup />
      </q-card-section>

      <!-- Dados da Estante -->
      <q-card-section class="column q-gutter-y-md q-pt-xs">
        <q-input
          v-model="form.name"
          outlined
          dense
          maxlength="50"
          counter
          label="Nome da estante *"
          placeholder="Ex: Favoritos de Fantasia"
        />

        <q-input
          v-model="form.description"
          outlined
          dense
          type="textarea"
          rows="2"
          label="Descrição (opcional)"
          placeholder="Sobre o que é essa estante?"
        />

        <div>
          <div class="row items-center justify-between q-mb-xs">
            <span class="text-caption text-weight-medium text-grey-8">
              Adicionar livros agora (opcional)
            </span>
            <span v-if="selectedBookIds.length > 0" class="text-caption text-primary text-weight-bold">
              {{ selectedBookIds.length }} {{ selectedBookIds.length === 1 ? 'selecionado' : 'selecionados' }}
            </span>
          </div>

          <q-input
            v-model="librarySearchTerm"
            outlined
            dense
            rounded
            clearable
            placeholder="Filtrar livros da sua biblioteca..."
            class="q-mb-sm"
          >
            <template #prepend>
              <q-icon name="search" color="primary" />
            </template>
          </q-input>

          <q-list
            bordered
            separator
            class="rounded-borders bg-white"
            style="max-height: 240px; overflow-y: auto; border-color: var(--cherry-border)"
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
                  :model-value="selectedBookIds.includes(book.id)"
                  color="primary"
                  @update:model-value="toggleBookSelection(book.id)"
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
        </div>
      </q-card-section>

      <!-- Rodapé -->
      <q-card-actions align="center" class="q-pt-sm" style="gap: 10px">
        <q-btn
          flat
          rounded
          label="Cancelar"
          color="grey-7"
          v-close-popup
          style="min-width: 100px;"
          />
        <q-btn
          unelevated
          rounded
          color="primary"
          label="Criar Estante"
          :loading="shelfStore.loading"
          :disable="!form.name.trim()"
          @click="handleCreateShelf"
          style="min-width: 100px;"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useBookStore } from '@/stores/book-store';
import { useShelfStore, type Shelf } from '@/stores/shelf-store';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'created', shelf: Shelf): void;
}>();

const bookStore = useBookStore();
const shelfStore = useShelfStore();
const { books: allLibraryBooks } = storeToRefs(bookStore);

const form = ref({
  name: '',
  description: '',
});
const librarySearchTerm = ref('');
const selectedBookIds = ref<string[]>([]);

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      form.value = { name: '', description: '' };
      librarySearchTerm.value = '';
      selectedBookIds.value = [];
    }
  },
);

const selectableLibraryBooks = computed(() => {
  const query = librarySearchTerm.value.trim().toLowerCase();
  if (!query) return allLibraryBooks.value;
  return allLibraryBooks.value.filter(
    (book) =>
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query),
  );
});

function toggleBookSelection(bookId: string) {
  if (selectedBookIds.value.includes(bookId)) {
    selectedBookIds.value = selectedBookIds.value.filter((id) => id !== bookId);
  } else {
    selectedBookIds.value.push(bookId);
  }
}

async function handleCreateShelf() {
  if (!form.value.name.trim()) return;

  const createdShelf = await shelfStore.createShelf({
    name: form.value.name,
    ...(form.value.description.trim() ? { description: form.value.description } : {}),
    bookIds: selectedBookIds.value,
  });

  emit('created', createdShelf);
  emit('update:modelValue', false);
}
</script>
