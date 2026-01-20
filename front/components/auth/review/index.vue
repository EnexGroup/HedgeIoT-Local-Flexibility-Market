<template>
  <div class="d-flex ga-0">
    <v-col cols="6" class="d-flex items-end flex-column ga-2">
      <BaseCard
        :headers="userHeaders"
        :values="authStore.form.user"
        cols="6"
      ></BaseCard>
      <BaseCard
        :headers="companyHeaders"
        :values="authStore.form.company"
        cols="6"
      ></BaseCard>
    </v-col>
    <v-col cols="6" class="d-flex items-start flex-column ga-2">
      <BaseCard
        :headers="documentsHeaders"
        :values="authStore.form.documents"
      ></BaseCard>
    </v-col>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/store';

const authStore = useAuthStore();

const companyHeaders = [
  { title: 'Company Name', value: 'cmp_name' },
  { title: 'Company Type', value: 'cmp_name' },
  { title: 'Company Address', value: 'cmp_address' },
  { title: 'Company Phone', value: 'cmp_phone' },
  { title: 'Company Role', value: 'role' },
];

const userHeaders = [
  { title: 'Name', value: 'usr_name' },
  { title: 'Email', value: 'usr_email' },
];

const documentsHeaders = [
  { title: 'Document 1', value: 'document1', type: 'file' },
  { title: 'Document 2', value: 'document2', type: 'file' },
  { title: 'Document 3', value: 'document3', type: 'file' },
  { title: 'Document 4', value: 'document4', type: 'file' },
];
</script>
