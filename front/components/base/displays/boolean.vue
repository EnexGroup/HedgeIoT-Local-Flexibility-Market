<template>
  <div>
    <v-icon :color="value ? 'primary' : 'error'">
      {{ value ? 'mdi-check' : 'mdi-close' }}
    </v-icon>
  </div>
</template>

<script setup>
const props = defineProps({
  value: {
    type: Boolean,
    required: true,
  },
});
</script>
