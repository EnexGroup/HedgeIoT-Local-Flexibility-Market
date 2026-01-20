<template>
  <BaseDialog title="Delete Portfolio" :status="assetStore.modal.status">
    <template #body>
      <div class="d-flex flex-column">
        <span class="text-primary">
          Are you sure you want to delete this Portfolio
          {{ assetStore.modal.item.prtf_name }} (id:
          {{ assetStore.modal.item?.prtf_id }}) ?
        </span>
        <span class="text-primary">
          If you continue all the assets will be without portfolio.</span
        >
      </div>
    </template>

    <template #actions>
      <v-spacer />
      <v-btn
        variant="text"
        color="error"
        @click="onNo"
        :loading="assetStore.modal.loading"
        >No</v-btn
      >
      <v-btn
        variant="flat"
        color="primary"
        @click="onYes"
        :loading="assetStore.modal.loading"
        >Yes</v-btn
      >
    </template>
  </BaseDialog>
</template>

<script setup>
import { useAssetStore } from '~/store';

const assetStore = useAssetStore();

function onYes() {
  const prtf_id = assetStore.modal.item?.prtf_id;
  assetStore.deletePortfolio(prtf_id);
}

function onNo() {
  assetStore.modal.status = false;
  assetStore.modal.type = null;
}
</script>
