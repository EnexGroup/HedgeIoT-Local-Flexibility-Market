<template>
  <BaseDialog :status="companyStore.deleteCmpModal" :title="`Delete company`">
    <template #body>
      <div class="custom__font_l_m text-primary">
        Are you sure you want to delete this company ?
      </div>
    </template>

    <template #actions>
      <v-btn class="mr-2" variant="text" color="error" @click="onNo">No</v-btn>
      <v-btn class="mr-2" variant="flat" color="primary" @click="onYes"
        >Yes</v-btn
      >
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { useCompanyStore } from '/store';

const companyStore = useCompanyStore();

function onNo() {
  companyStore.deleteCmpModal = false;
}

function onYes() {
  //todo: delete user

  companyStore.deleteCompany();
}
</script>
