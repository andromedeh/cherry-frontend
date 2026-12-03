<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card v-if="book" class="cherry-card q-pa-md" style="width: 100%; max-width: 680px">
      <q-card-section class="row justify-end q-pa-none relative-position" style="z-index: 2">
        <q-btn
          flat
          round
          dense
          icon="close"
          color="grey-7"
          @click="$emit('update:modelValue', false)"
        />
      </q-card-section>

      <q-card-section class="row q-col-gutter-x-lg q-pt-xs items-start">
        <!-- Coluna da Capa (alinhada no topo) -->
        <div class="col-12 col-sm-4 column items-center q-mb-md q-mb-sm-none">
          <!-- Capa Real -->
          <q-img
            v-if="book.coverUrl && !imageError"
            :src="book.coverUrl"
            :ratio="2 / 3"
            fit="cover"
            class="rounded-borders shadow-2"
            style="width: 100%; max-width: 190px; border: 1px solid var(--cherry-border)"
            @load="checkBlankCover"
            @error="imageError = true"
          />

          <!-- Capa Padrão Aesthetic (quando não há imagem ou falha) -->
          <div
            v-else
            class="default-book-cover column justify-between q-pa-md text-center rounded-borders shadow-2"
            style="width: 100%; max-width: 190px"
          >
            <div class="default-cover-frame column justify-between full-height q-pa-sm">
              <div class="column items-center q-pt-xs">
                <q-icon name="auto_awesome" size="16px" color="primary" class="opacity-70" />
                <span class="cover-edition-tag text-uppercase q-mt-xs">Cherry Edition</span>
              </div>

              <div class="q-my-auto q-px-xs">
                <div class="font-serif text-subtitle1 text-weight-bold text-dark book-title-wrap">
                  {{ book.title }}
                </div>
                <div class="cover-divider q-mx-auto q-my-xs" />
              </div>

              <div class="text-caption text-grey-8 full-width ellipsis q-pb-xs">
                {{ book.author }}
              </div>
            </div>
          </div>

          <q-rating
            :model-value="book.rating || 0"
            readonly
            size="22px"
            color="accent"
            icon="star_border"
            icon-selected="star"
            class="q-mt-md"
          />
        </div>

        <!-- Coluna de Informações -->
        <div class="col-12 col-sm-8 column justify-between">
          <div>
            <q-badge
              :color="statusInfo.color"
              :text-color="statusInfo.textColor"
              rounded
              class="q-px-sm q-py-xs text-weight-medium q-mb-sm"
            >
              {{ statusInfo.label }}
            </q-badge>

            <div class="font-serif text-h4 text-weight-bold text-dark">
              {{ book.title }}
            </div>
            <div class="text-subtitle1 text-grey-7 q-mb-md">
              {{ book.author }}
            </div>

            <!-- Gêneros -->
            <div v-if="book.genres.length > 0" class="row q-gutter-xs q-mb-md">
              <q-chip
                v-for="genre in book.genres"
                :key="genre"
                dense
                color="pink-1"
                text-color="primary"
              >
                {{ genre }}
              </q-chip>
            </div>

            <!-- Informações da Leitura -->
            <div
              class="row q-col-gutter-sm q-pa-sm q-mb-md rounded-borders"
              style="background-color: var(--cherry-bg); border: 1px solid var(--cherry-border)"
            >
              <div class="col-4">
                <div class="text-caption text-grey-6">Páginas</div>
                <div class="text-body2 text-weight-medium">
                  {{ book.currentPage || 0 }} / {{ book.pages || '-' }}
                </div>
              </div>
              <div class="col-4">
                <div class="text-caption text-grey-6">Início</div>
                <div class="text-body2 text-weight-medium">{{ book.startDate || '-' }}</div>
              </div>
              <div class="col-4">
                <div class="text-caption text-grey-6">Término</div>
                <div class="text-body2 text-weight-medium">{{ book.finishDate || '-' }}</div>
              </div>
            </div>

            <!-- Sinopse -->
            <div v-if="book.synopsis" class="q-mb-md">
              <div class="text-caption text-weight-bold text-uppercase text-grey-7 q-mb-xs">
                Sinopse
              </div>
              <p class="text-body2 text-grey-8" style="max-height: 110px; overflow-y: auto">
                {{ book.synopsis }}
              </p>
            </div>

            <!-- Anotações Pessoais -->
            <div v-if="book.notes" class="q-mb-md">
              <div class="text-caption text-weight-bold text-uppercase text-primary q-mb-xs">
                Minhas Anotações & Quotes
              </div>
              <div
                class="text-body2 text-italic q-pa-sm rounded-borders"
                style="background-color: #fdf7f8; border-left: 3px solid var(--q-primary)"
              >
                "{{ book.notes }}"
              </div>
            </div>
          </div>

          <!-- Ações -->
          <div class="row items-center justify-between q-pt-md" style="border-top: 1px solid var(--cherry-border)">
            <q-btn
              flat
              rounded
              dense
              icon="delete_outline"
              color="negative"
              label="Excluir"
              @click="$emit('delete', book)"
            />

            <div class="row q-gutter-sm">
              <q-btn
                outline
                rounded
                color="primary"
                icon="bookmark_add"
                label="Estantes"
                @click="$emit('manage-shelves', book)"
              />
              <q-btn
                unelevated
                rounded
                color="primary"
                icon="edit"
                label="Editar"
                @click="$emit('edit', book)"
              />
            </div>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { type Book, READING_STATUS_MAP } from '../../utils/constants';

const props = defineProps<{
  modelValue: boolean;
  book: Book | null;
}>();

defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'edit', book: Book): void;
  (e: 'delete', book: Book): void;
  (e: 'manage-shelves', book: Book): void;
}>();

const imageError = ref(false);

watch(
  () => props.book?.coverUrl,
  () => {
    imageError.value = false;
  },
);

// Detecta o pixel transparente 1x1 que a Open Library envia quando não acha o ISBN
function checkBlankCover(src: string) {
  const img = new Image();
  img.onload = () => {
    if (img.naturalWidth <= 1 || img.naturalHeight <= 1) {
      imageError.value = true;
    }
  };
  img.src = src;
}

const statusInfo = computed(() => {
  return props.book ? READING_STATUS_MAP[props.book.status] : READING_STATUS_MAP.WANT_TO_READ;
});
</script>

<style scoped lang="scss">
.default-book-cover {
  aspect-ratio: 2 / 3;
  background: linear-gradient(155deg, #fdf8f8 0%, #f5e4e7 60%, #edd3d8 100%);
  position: relative;
  overflow: hidden;
  border: 1px solid var(--cherry-border);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 10px;
    background: linear-gradient(
      90deg,
      rgba(158, 59, 75, 0.14) 0%,
      rgba(255, 255, 255, 0.35) 55%,
      rgba(158, 59, 75, 0.06) 100%
    );
    border-right: 1px solid rgba(158, 59, 75, 0.12);
  }
}

.default-cover-frame {
  border: 1px solid rgba(158, 59, 75, 0.22);
  border-radius: 6px;
  margin-left: 4px;
}

.cover-edition-tag {
  font-size: 9px;
  letter-spacing: 0.14em;
  color: $primary;
  opacity: 0.75;
}

.cover-divider {
  width: 24px;
  height: 1px;
  background-color: rgba(158, 59, 75, 0.35);
}

.book-title-wrap {
  white-space: normal;
  overflow-wrap: break-word;
  word-break: break-word;
  line-height: 1.3;
}
</style>
