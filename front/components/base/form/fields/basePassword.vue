<template>
  <v-text-field
    dense
    :type="showPassword ? 'text' : 'password'"
    :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
    @click:append-inner="showPassword = !showPassword"
  />
</template>

<script lang="ts" setup>
import { ref } from 'vue';

const showPassword: Ref<boolean> = ref(false);
</script>
