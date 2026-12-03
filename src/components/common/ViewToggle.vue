<template>
  <q-btn-toggle
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue',$event)"
    unelevated
    rounded
    color="white"
    text-color="grey-7"
    toggle-color="primary"
    toggle-text-color="white"
    class="cherry-toggle"
    :options="[
      { value: 'grid', icon: 'grid_view', slot: 'grid' },
      { value: 'list', icon: 'view_agenda', slot: 'list' },
    ]"
  >
    <template #grid>
      <q-tooltip>Cards</q-tooltip>
    </template>
    <template #list>
      <q-tooltip>Linha</q-tooltip>
    </template>
  </q-btn-toggle>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: 'grid' | 'list';
}>();

defineEmits<{
  (e: 'update:modelValue', value: 'grid' | 'list'): void;
}>();
</script>

<style scoped lang="scss">
.cherry-toggle {
  border: 1px solid var(--cherry-border);
}
</style>
