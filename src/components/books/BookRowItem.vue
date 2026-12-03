<template>
  <q-card
    flat
    class="cherry-card book-row q-pa-md cursor-pointer"
    @click="$emit('select', book)"
  >
    <div class="row items-center no-wrap q-col-gutter-md">
      <!-- Mini Capa -->
      <div class="col-auto">
        <q-img
          v-if="book.coverUrl"
          :src="book.coverUrl"
          width="68px"
          height="100px"
          fit="cover"
          class="rounded-borders"
          style="border: 1px solid var(--cherry-border)"
        />
        <div
          v-else
          class="flex flex-center bg-pink-1 text-primary rounded-borders"
          style="width: 68px; height: 100px; border: 1px solid var(--cherry-border)"
        >
          <q-icon name="auto_stories" size="26px" />
        </div>
      </div>

      <!-- Informações Principais -->
      <div class="col min-width-0">
        <div class="row items-center q-gutter-x-sm q-mb-xs">
          <q-badge
            :color="statusInfo.color"
            :text-color="statusInfo.textColor"
            rounded
            class="q-px-sm q-py-xs text-weight-medium"
          >
            {{ statusInfo.label }}
          </q-badge>

          <q-rating
            :model-value="book.rating || 0"
            readonly
            size="15px"
            color="accent"
            icon="star_border"
            icon-selected="star"
          />
        </div>

        <div class="font-serif text-h6 text-weight-bold text-dark ellipsis">
          {{ book.title }}
        </div>
        <div class="text-caption text-grey-7 q-mb-xs">
          por <span class="text-weight-medium text-dark">{{ book.author }}</span>
          <span v-if="book.pages"> • {{ book.pages }} páginas</span>
        </div>

        <!-- Sinopse curta -->
        <p v-if="book.synopsis" class="text-body2 text-grey-8 ellipsis-2-lines q-mb-sm">
          {{ book.synopsis }}
        </p>

        <!-- Tags de Gênero -->
        <div class="row q-gutter-xs">
          <q-chip
            v-for="genre in book.genres"
            :key="genre"
            dense
            size="sm"
            color="pink-1"
            text-color="primary"
            class="q-ma-none q-mr-xs"
          >
            {{ genre }}
          </q-chip>
        </div>
      </div>

      <!-- Ações Rápidas -->
      <div class="col-auto column items-end justify-between self-stretch">
        <div class="row q-gutter-xs" @click.stop>
          <q-btn
            flat
            round
            dense
            size="sm"
            icon="edit"
            color="grey-7"
            @click="$emit('edit', book)"
          >
            <q-tooltip>Editar livro</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            dense
            size="sm"
            icon="delete_outline"
            color="negative"
            @click="$emit('delete', book)"
          >
            <q-tooltip>Excluir</q-tooltip>
          </q-btn>
        </div>

        <div v-if="book.status === 'READING' && book.pages" class="text-right" style="min-width: 110px">
          <div class="text-caption text-grey-7">
            {{ book.currentPage || 0 }} / {{ book.pages }} pág.
          </div>
          <q-linear-progress
            :value="(book.currentPage || 0) / book.pages"
            color="primary"
            track-color="pink-1"
            rounded
            size="6px"
            class="q-mt-xs"
          />
        </div>
      </div>
    </div>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { type Book, READING_STATUS_MAP } from '../../utils/constants';

const props = defineProps<{
  book: Book;
}>();

defineEmits<{
  (e: 'select', book: Book): void;
  (e: 'edit', book: Book): void;
  (e: 'delete', book: Book): void;
}>();

const statusInfo = computed(() => READING_STATUS_MAP[props.book.status]);
</script>

<style scoped lang="scss">
.book-row {
  transition: border-color 0.2s ease, background-color 0.2s ease;

  &:hover {
    border-color: $secondary;
    background-color: #fffcfd;
  }
}
</style>
