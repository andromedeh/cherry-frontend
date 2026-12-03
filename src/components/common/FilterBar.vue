<template>
  <div class="cherry-card q-pa-md q-mb-lg">
    <div class="row q-col-gutter-md items-center">
      <!-- Busca por título ou autor -->
      <div class="col-12 col-md-4">
        <q-input
          :model-value="search"
          @update:model-value="$emit('update:search', String($event ?? ''))"
          outlined
          dense
          rounded
          clearable
          placeholder="Buscar por título ou autor..."
        >
          <template #prepend>
            <q-icon name="search" color="primary" />
          </template>
        </q-input>
      </div>

      <!-- Filtro por Status -->
      <div class="col-12 col-sm-4 col-md-3">
        <q-select
          :model-value="status"
          @update:model-value="$emit('update:status', $event)"
          outlined
          dense
          rounded
          clearable
          emit-value
          map-options
          :options="statusOptions"
          label="Status de leitura"
        />
      </div>

      <!-- Filtro por Gênero -->
      <div class="col-12 col-sm-4 col-md-3">
        <q-select
          :model-value="genre"
          @update:model-value="$emit('update:genre', $event)"
          outlined
          dense
          rounded
          clearable
          :options="LITERARY_GENRES"
          label="Gênero literário"
        />
      </div>

      <!-- Filtro por Nota Mínima -->
      <div class="col-12 col-sm-4 col-md-2">
        <q-select
          :model-value="minRating"
          @update:model-value="$emit('update:minRating', $event ?? 0)"
          outlined
          dense
          rounded
          emit-value
          map-options
          :options="ratingOptions"
          label="Classificação"
        />
      </div>
    </div>

    <!-- Linha inferior com contagem e botão de limpar filtros -->
    <div v-if="hasActiveFilters" class="row items-center justify-between q-mt-sm q-pt-xs">
      <span class="text-caption text-grey-7">
        Exibindo {{ totalFiltered }} {{ totalFiltered === 1 ? 'livro' : 'livros' }}
      </span>
      <q-btn
        flat
        dense
        rounded
        size="sm"
        color="primary"
        icon="filter_alt_off"
        label="Limpar filtros"
        @click="$emit('clear')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  type ReadingStatus,
  READING_STATUS_MAP,
  LITERARY_GENRES,
} from '../../utils/constants';

const props = defineProps<{
  search: string;
  status: ReadingStatus | null;
  genre: string | null;
  minRating: number;
  totalFiltered: number;
}>();

defineEmits<{
  (e: 'update:search', value: string): void;
  (e: 'update:status', value: ReadingStatus | null): void;
  (e: 'update:genre', value: string | null): void;
  (e: 'update:minRating', value: number): void;
  (e: 'clear'): void;
}>();

const statusOptions = Object.entries(READING_STATUS_MAP).map(([value, info]) => ({
  label: info.label,
  value: value as ReadingStatus,
}));

const ratingOptions = [
  { label: 'Todas as notas', value: 0 },
  { label: '5 estrelas', value: 5 },
  { label: '4 estrelas', value: 4 },
  { label: '3 estrelas', value: 3 },
  { label: '2 estrelas', value: 2 },
  { label: '1 estrela', value: 1 }
];

const hasActiveFilters = computed(() => {
  return (
    props.search.trim() !== '' ||
    props.status !== null ||
    props.genre !== null ||
    props.minRating > 0
  );
});
</script>
