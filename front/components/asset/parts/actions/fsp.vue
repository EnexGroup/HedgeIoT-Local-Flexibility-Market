<template>
  <div>
    <v-btn variant="text" color="primary" icon="mdi-pencil" @click="onEdit()" />
    <v-btn
      variant="text"
      color="error"
      icon="mdi-trash-can-outline"
      @click="onDelete()"
    />
  </div>
</template>

<script setup lang="ts">
const emits = defineEmits(['edit', 'delete']);

function onDelete() {
  emits('delete');
}

function onEdit() {
  emits('edit');
}
</script>
