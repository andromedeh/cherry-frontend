<template>
  <q-card
    flat
    class="cherry-card book-card cursor-pointer column no-wrap"
    @click="$emit('select', book)"
  >
    <div class="book-cover-wrapper relative-position overflow-hidden">
      <q-img
        v-if="book.coverUrl"
        :src="book.coverUrl"
        :ratio="2 / 3"
        fit="cover"
        class="book-cover"
      >
        <template #error>
          <div class="absolute-full flex flex-center bg-pink-1 text-primary column q-pa-sm text-center">
            <q-icon name="menu_book" size="32px" class="q-mb-xs" />
            <span class="text-caption text-weight-medium book-title-wrap">{{ book.title }}</span>
          </div>
        </template>
      </q-img>

      <div
        v-else
        class="book-placeholder flex flex-center column q-pa-md text-center"
      >
        <q-icon name="auto_stories" size="36px" color="primary" class="q-mb-sm opacity-60" />
        <div class="font-serif text-subtitle1 text-weight-bold text-dark full-width book-title-wrap">
          {{ book.title }}
        </div>
        <div class="text-caption text-grey-7 q-mt-xs full-width ellipsis">
          {{ book.author }}
        </div>
      </div>

      <q-badge
        :color="statusInfo.color"
        :text-color="statusInfo.textColor"
        class="status-badge text-weight-medium"
        rounded
      >
        {{ statusInfo.label }}
      </q-badge>
    </div>

    <q-card-section class="q-pa-sm col column justify-between">
      <div>
        <div class="text-subtitle2 text-weight-bold text-dark book-title-wrap">
          {{ book.title }}
        </div>
        <div class="text-caption text-grey-7 ellipsis q-mt-xs">
          {{ book.author }}
        </div>
      </div>

      <!-- Avaliação -->
      <div class="row items-center justify-between q-mt-sm">
        <q-rating
          :model-value="book.rating || 0"
          readonly
          size="14px"
          color="accent"
          icon="star_border"
          icon-selected="star"
        />
      </div>
    </q-card-section>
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
}>();

const statusInfo = computed(() => READING_STATUS_MAP[props.book.status]);
</script>

<style scoped lang="scss">
.book-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  height: 100%;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 24px rgba(158, 59, 75, 0.08);
  }
}

.book-cover-wrapper {
  border-radius: 13px 13px 0 0;
  background-color: #f7edef;
}

.book-placeholder {
  aspect-ratio: 2 / 3;
  background: linear-gradient(145deg, #faeff1 0%, #f2dfe3 100%);
}

.book-title-wrap {
  white-space: normal;
  overflow-wrap: break-word;
  word-break: break-word;
  line-height: 1.3;
}

.status-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 10px;
  font-size: 11px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}
</style>
