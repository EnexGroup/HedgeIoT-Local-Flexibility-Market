<template>
  <v-slide-group
    v-model="model"
    class="pa-4 w-100"
    center-active
    :show-arrows="false"
  >
    <v-slide-group-item
      v-for="(result, index) in settlementResults"
      :key="index"
      v-slot="{ isSelected, toggle }"
    >
      <ResultsCard :isSelected="isSelected" :toggle="toggle" :item="result" />
    </v-slide-group-item>
  </v-slide-group>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  settlementResults: {
    type: Array,
    required: true,
  },
});

const model = ref(null);
</script>
