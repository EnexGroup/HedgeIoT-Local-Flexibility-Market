<template>
  <NuxtLayout name="dashboard">
    <MtusDetails :mtuId="mtuId" />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const route = useRoute();
const mtuId = computed(() => Number(route?.params?.mtuId));
</script>
