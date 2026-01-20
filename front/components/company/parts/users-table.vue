<template>
  <BaseTableMain
    :headers="headers"
    :items="users"
    :loading="companyStore.loading"
  >
    <template #top>
      <div class="my-2 d-flex items-center justify-end">
        <v-col cols="3" class="d-flex justify-end">
          <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-plus"
            rounded="xl"
            @click="onAdd"
          >
            Add User
          </v-btn>
        </v-col>
      </div>
    </template>

    <template #item.usr_date_created="{ value }">
      <BaseDisplaysDateTime :value="value" />
    </template>

    <template #item.actions="{ item }">
      <div class="d-inline-flex">
        <v-btn
          color="primary"
          variant="text"
          icon="mdi-pencil"
          @click="onEdit(item)"
        />
        <v-btn
          color="error"
          variant="text"
          icon="mdi-trash-can-outline"
          @click="onDelete(item)"
        />
      </div>
    </template>
  </BaseTableMain>
</template>

<script setup lang="ts">
import { User } from '~/types/auth';
import { useCompanyStore } from '/store';

const companyStore = useCompanyStore();

function onAdd() {
  companyStore.userModal.status = true;
  companyStore.userModal.type = 'create';
}

function onEdit(item: User) {
  Object.assign(companyStore.userModal.user, item);
  companyStore.userModal.status = true;
  companyStore.userModal.type = 'edit';
}

function onDelete(item: User) {
  Object.assign(companyStore.userModal.user, item);
  companyStore.userModal.status = true;
  companyStore.userModal.type = 'delete';
}

const headers = [
  { title: 'ID', value: 'usr_id', align: 'center' },
  { title: 'Name', value: 'usr_name', align: 'center' },
  { title: 'Email', value: 'usr_email', align: 'center' },
  { title: 'Status', value: 'usr_active', align: 'center' },
  { title: 'Created', value: 'usr_date_created', align: 'center' },
  { value: 'actions' },
];

defineProps({
  users: {
    type: Array,
    default: () => [],
  },
});
</script>
