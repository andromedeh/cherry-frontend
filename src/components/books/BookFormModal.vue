<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" persistent>
    <q-card class="cherry-card q-pa-md" style="width: 100%; max-width: 620px">
      <!-- Cabeçalho -->
      <q-card-section class="row items-center justify-between q-pb-sm">
        <div class="font-serif text-h5 text-weight-bold text-primary">
          {{ isEditing ? 'Editar Livro' : 'Adicionar Novo Livro' }}
        </div>
        <q-btn flat round dense icon="close" color="grey-7" v-close-popup />
      </q-card-section>

      <!-- Busca Automática (Open Library) -->
      <q-card-section v-if="!isEditing" class="q-pt-none">
        <div class="text-caption text-grey-7 q-mb-xs">
          Busque pelo título ou ISBN na Open Library para preencher automaticamente:
        </div>
        <div class="row q-gutter-sm">
          <q-input
            v-model="searchQuery"
            outlined
            dense
            rounded
            placeholder="Ex: Orgulho e Preconceito ou 9788544001820"
            class="col"
            @keyup.enter="searchBooksOnline"
          >
            <template #prepend>
              <q-icon name="search" color="primary" />
            </template>
          </q-input>
          <q-btn
            unelevated
            rounded
            color="secondary"
            text-color="dark"
            label="Buscar"
            :loading="searching"
            @click="searchBooksOnline"
          />
        </div>

        <!-- Resultados da Busca -->
        <q-list
          v-if="searchResults.length > 0"
          bordered
          separator
          class="rounded-borders q-mt-sm bg-white"
          style="max-height: 200px; overflow-y: auto; border-color: var(--cherry-border)"
        >
          <q-item
            v-for="item in searchResults"
            :key="item.key"
            clickable
            v-ripple
            @click="applySearchResult(item)"
          >
            <q-item-section avatar>
              <q-img
                v-if="item.coverPreviewUrl"
                :src="item.coverPreviewUrl"
                width="36px"
                height="52px"
                fit="cover"
                class="rounded-borders"
              />
              <q-icon v-else name="book" color="primary" />
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-weight-medium">{{ item.title }}</q-item-label>
              <q-item-label caption>{{ item.author }} • {{ item.pages || '?' }} pág.</q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-btn
                flat
                dense
                size="sm"
                color="primary"
                label="Usar"
                :loading="loadingDetailsKey === item.key"
              />
            </q-item-section>
          </q-item>
        </q-list>

        <div
          v-else-if="hasSearched && !searching"
          class="text-caption text-grey-6 q-mt-xs q-pl-sm"
        >
          Nenhum livro encontrado para "{{ lastSearchedTerm }}". Tente buscar em inglês ou preencher manualmente.
        </div>
      </q-card-section>

      <q-separator class="q-my-xs" style="background: var(--cherry-border)" />

      <!-- Formulário Manual -->
      <q-card-section
        class="column"
        style="gap: 18px; max-height: 65vh; overflow-y: auto"
      >
        <div class="row q-col-gutter-x-md">
          <div class="col-12 col-sm-8">
            <q-input
              v-model="form.title"
              outlined
              dense
              hide-bottom-space
              label="Título do Livro *"
              :rules="[(val) => !!val || 'O título é obrigatório']"
            />
          </div>
          <div class="col-12 col-sm-4">
            <q-select
              v-model="form.status"
              outlined
              dense
              emit-value
              map-options
              :options="statusOptions"
              label="Status de Leitura"
            />
          </div>
        </div>

        <div class="row q-col-gutter-x-md">
          <div class="col-12 col-sm-7">
            <q-input v-model="form.author" outlined dense label="Autor(a) *" />
          </div>
          <div class="col-6 col-sm-2">
            <q-input v-model.number="form.pages" outlined dense type="number" label="Páginas" />
          </div>
          <div class="col-6 col-sm-3">
            <q-input
              v-model.number="form.currentPage"
              outlined
              dense
              type="number"
              label="Pág. atual"
            />
          </div>
        </div>

        <div class="row q-col-gutter-x-md items-center">
          <div class="col-12 col-sm-8">
            <q-input
              v-model="form.coverUrl"
              outlined
              dense
              label="URL da Capa (imagem)"
              placeholder="https://..."
            />
          </div>
          <div class="col-12 col-sm-4">
            <div class="text-caption text-grey-7">Classificação:</div>
            <q-rating
              v-model="form.rating"
              size="22px"
              color="accent"
              icon="star_border"
              icon-selected="star"
            />
          </div>
        </div>

        <!-- Gêneros Literários -->
        <q-select
          v-model="form.genres"
          outlined
          dense
          multiple
          use-chips
          use-input
          new-value-mode="add-unique"
          :options="LITERARY_GENRES"
          label="Gêneros Literários (digite e aperte Enter para criar)"
        />

        <!-- Datas de Leitura -->
        <div class="row q-col-gutter-x-md">
          <div class="col-6">
            <q-input v-model="form.startDate" outlined dense type="date" label="Início da leitura" stack-label />
          </div>
          <div class="col-6">
            <q-input v-model="form.finishDate" outlined dense type="date" label="Término da leitura" stack-label />
          </div>
        </div>

        <!-- Sinopse -->
        <q-input
          v-model="form.synopsis"
          outlined
          dense
          type="textarea"
          rows="2"
          label="Sinopse"
        />

        <!-- Anotações Pessoais -->
        <q-input
          v-model="form.notes"
          outlined
          dense
          type="textarea"
          rows="2"
          label="Minhas impressões / quotes favoritas"
        />
      </q-card-section>

      <!-- Rodapé -->
      <q-card-actions align="right" class="q-pt-md">
        <q-btn flat rounded label="Cancelar" color="grey-7" v-close-popup />
        <q-btn
          unelevated
          rounded
          color="primary"
          :label="isEditing ? 'Salvar Alterações' : 'Adicionar à Biblioteca'"
          :disable="!form.title || !form.author"
          @click="handleSubmit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import {
  type Book,
  type ReadingStatus,
  READING_STATUS_MAP,
  LITERARY_GENRES,
} from '../../utils/constants';

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  cover_i?: number;
  number_of_pages_median?: number;
  first_sentence?: string[] | string;
}

interface OpenLibraryWorkDetails {
  description?: string | { value?: string };
}

interface SearchResultPreview {
  key: string;
  title: string;
  author: string;
  fallbackSynopsis: string;
  pages: number;
  coverPreviewUrl: string;
  coverLargeUrl: string;
}

const props = defineProps<{
  modelValue: boolean;
  bookToEdit?: Book | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save', bookData: Omit<Book, 'id'> & { id?: string }): void;
}>();

const isEditing = computed(() => !!props.bookToEdit);

const statusOptions = Object.entries(READING_STATUS_MAP).map(([value, info]) => ({
  label: info.label,
  value: value as ReadingStatus,
}));

const defaultForm = (): Omit<Book, 'id'> => ({
  title: '',
  author: '',
  coverUrl: '',
  synopsis: '',
  pages: 0,
  currentPage: 0,
  rating: 0,
  status: 'WANT_TO_READ',
  genres: [],
  notes: '',
  startDate: '',
  finishDate: '',
});

const form = ref<Omit<Book, 'id'>>(defaultForm());
const searchQuery = ref('');
const searching = ref(false);
const hasSearched = ref(false);
const lastSearchedTerm = ref('');
const loadingDetailsKey = ref<string | null>(null);
const searchResults = ref<SearchResultPreview[]>([]);

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      searchResults.value = [];
      searchQuery.value = '';
      hasSearched.value = false;
      lastSearchedTerm.value = '';
      loadingDetailsKey.value = null;

      if (props.bookToEdit) {
        form.value = {
          ...props.bookToEdit,
          rating: props.bookToEdit.rating ?? 0,
          genres: [...props.bookToEdit.genres],
        };
      } else {
        form.value = defaultForm();
      }
    }
  },
);

async function searchBooksOnline() {
  const term = searchQuery.value.trim();
  if (!term) return;

  searching.value = true;
  hasSearched.value = true;
  lastSearchedTerm.value = term;

  try {
    const query = encodeURIComponent(term);
    const fields = 'key,title,author_name,cover_i,number_of_pages_median,first_sentence';
    const response = await fetch(
      `https://openlibrary.org/search.json?q=${query}&limit=6&fields=${fields}`,
    );

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status}`);
    }

    const data = (await response.json()) as { docs?: OpenLibraryDoc[] };

    searchResults.value = (data.docs || []).map((doc, index) => {
      const firstSentence = Array.isArray(doc.first_sentence)
        ? doc.first_sentence[0] || ''
        : doc.first_sentence || '';

      return {
        key: doc.key || `item-${index}`,
        title: doc.title || 'Sem título',
        author: doc.author_name?.join(', ') || 'Autor desconhecido',
        fallbackSynopsis: firstSentence,
        pages: doc.number_of_pages_median || 0,
        coverPreviewUrl: doc.cover_i
          ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
          : '',
        coverLargeUrl: doc.cover_i
          ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
          : '',
      };
    });
  } catch (error) {
    console.error('Erro ao buscar livro na Open Library:', error);
    searchResults.value = [];
  } finally {
    searching.value = false;
  }
}

async function applySearchResult(item: SearchResultPreview) {
  form.value.title = item.title;
  form.value.author = item.author;
  form.value.coverUrl = item.coverLargeUrl;

  if (item.pages > 0) {
    form.value.pages = item.pages;
  } else {
    delete form.value.pages;
  }

  // Busca a sinopse completa na rota /works/ da Open Library
  let description = item.fallbackSynopsis;
  if (item.key.startsWith('/works/')) {
    loadingDetailsKey.value = item.key;
    try {
      const res = await fetch(`https://openlibrary.org${item.key}.json`);
      if (res.ok) {
        const workData = (await res.json()) as OpenLibraryWorkDetails;
        if (typeof workData.description === 'string') {
          description = workData.description;
        } else if (workData.description?.value) {
          description = workData.description.value;
        }
      }
    } catch {
      // Mantém o fallback caso a obra não tenha sinopse detalhada
    } finally {
      loadingDetailsKey.value = null;
    }
  }

  form.value.synopsis = description;
  searchResults.value = [];
}

function handleSubmit() {
  if (!form.value.title || !form.value.author) return;
  emit('save', {
    ...(props.bookToEdit?.id ? { id: props.bookToEdit.id } : {}),
    ...form.value,
  });
  emit('update:modelValue', false);
}
</script>
