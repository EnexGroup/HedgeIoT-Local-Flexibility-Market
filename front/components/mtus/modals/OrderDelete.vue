<template>
  <BaseDialog width="1000" :status="marketStore.orders.modal.status">
    <template #title>
      <div class="d-flex ga-4">
        <span> Delete Order </span>
      </div>
    </template>

    <template #body>
      <div class="custom__font_l_sb text-primary">
        Are you sure you want to delete this order?
      </div>
    </template>

    <template #actions>
      <v-spacer />
      <v-btn class="mr-2" variant="text" color="error" @click="onClose">
        Close
      </v-btn>
      <v-btn class="mr-2" variant="flat" color="primary" @click="onSubmit">
        Submit
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script setup>
import { useMarketStore } from '~/store';

const marketStore = useMarketStore();

function onClose() {
  marketStore.closeCreateOrEditModal();
}

function onSubmit() {
  marketStore.deleteOrder();
}
</script>
