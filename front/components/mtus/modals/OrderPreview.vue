<template>
  <BaseDialog width="1000" :status="marketStore.orders.modal.status">
    <template #title>
      <div class="d-flex ga-4">
        <span> Order </span>
      </div>
    </template>

    <template #body>
      <MtusModalsPartsPreview :item="marketStore.orders.modal.item" />
    </template>

    <template #actions>
      <v-spacer />
      <v-btn class="mr-2" variant="text" color="error" @click="onClose">
        Close</v-btn
      >
    </template>
  </BaseDialog>
</template>

<script setup>
import { useMarketStore } from '~/store';

const marketStore = useMarketStore();

function onClose() {
  marketStore.closeCreateOrEditModal();
}
</script>
