<template>
  <NuxtLayout name="dashboard">
    <CompanyDetails :companyId="companyId" />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const route = useRoute();
const companyId = computed(() => Number(route?.params?.cmpId));
</script>
