<template>
  <div class="d-inline-flex my-2 px-2">
    <div class="d-inline-flex">
      <v-btn
        variant="text"
        color="primary"
        icon="mdi-pencil"
        @click="onEdit()"
      />
      <v-btn
        variant="text"
        color="error"
        icon="mdi-trash-can-outline"
        @click="onDelete()"
      />
      <div style="width: 120px">
        <v-btn
          variant="text"
          color="primary"
          :class="{ 'd-none': value == TAssetStatus.ACTIVE }"
          @click="onEvaluate"
        >
          Evaluate
        </v-btn>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { TAssetStatus } from '~/types/assets';

const emits = defineEmits(['edit', 'delete', 'evaluate']);

function onDelete() {
  emits('delete');
}

function onEdit() {
  emits('edit');
}

function onEvaluate() {
  emits('evaluate');
}

const props = defineProps({
  value: {
    type: String,
    required: true,
  },
});
</script>
