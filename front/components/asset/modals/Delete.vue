<template>
  <BaseDialog title="Delete Asset" :status="assetStore.modal.status">
    <template #body>
      <span class="text-primary">
        Are you sure you want to delete Asset (ast_id:
        {{ assetStore.modal.item.ast_id }}) ?
      </span>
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
  const ast_id = assetStore.modal.item?.ast_id;
  assetStore.deleteAsset(ast_id);
}

function onNo() {
  assetStore.modal.status = false;
  assetStore.modal.type = null;
}
</script>
