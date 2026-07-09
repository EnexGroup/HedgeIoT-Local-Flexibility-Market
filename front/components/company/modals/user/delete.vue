<template>
  <BaseDialog
    :status="companyStore.userModal.status"
    :title="`Delete user from company`"
  >
    <template #body>
      <div class="custom__font_l_m text-primary">
        Are you sure you want to delete this user ?
      </div>
    </template>

    <template #actions>
      <v-btn class="mr-2" variant="text" color="error" @click="onNo">
        No
      </v-btn>
      <v-btn class="mr-2" variant="flat" color="primary" @click="onYes">
        Yes
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { useCompanyStore } from '/store';

const companyStore = useCompanyStore();

function onNo() {
  Object.keys(companyStore.userModal.user).forEach(
    (key) => (companyStore.userModal.user[key] = null)
  );
  companyStore.userModal.status = false;
}

function onYes() {
  //todo: delete user

  companyStore.deleteUser();
}
</script>
