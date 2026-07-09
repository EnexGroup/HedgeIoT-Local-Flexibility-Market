<template>
  <div class="d-inline-flex">
    <v-btn
      variant="text"
      color="primary"
      @click="onEvaluate"
      v-if="value != TAssetStatus.ACTIVE"
    >
      Evaluate
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { TAssetStatus } from '~/types/assets';

const emits = defineEmits(['evaluate']);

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
