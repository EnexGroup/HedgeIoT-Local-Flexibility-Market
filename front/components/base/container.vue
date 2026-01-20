<template>
  <div v-if="loading" class="w-full h-full d-flex justify-center align-center">
    <v-progress-circular
      color="primary"
      indeterminate
      :size="70"
      :width="7"
    ></v-progress-circular>
  </div>
  <div v-else class="h-full mb-0 d-flex flex-column overflow-hidden min-h-0">
    <slot name="top">
      <div
        style="display: flex; justify-content: space-between; width: 100%"
        class="px-4 mb-2 items-center flex-shrink-0"
      >
        <div class="d-flex custom__font_h1_sb text-primary">{{ title }}</div>
      </div>
    </slot>

    <v-sheet
      class="flex-1 overflow-hidden min-h-0"
      :rounded="rounded"
      :color="color"
    >
      <slot />
    </v-sheet>
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  title: {
    type: String,
    default: 'Section Title',
  },
  color: {
    type: String,
    default: 'white',
  },
  rounded: {
    type: String,
    default: 'xl',
  },
  loading: {
    type: Boolean,
    default: false,
  },
});
</script>
