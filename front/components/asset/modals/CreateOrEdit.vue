<template>
  <BaseDialog :status="assetStore.modal.status" :title="title" width="900">
    <template #body>
      <AssetModalsPartsPortfolioInformation v-if="isPorfolio" />
      <AssetModalsPartsInformation v-else />
    </template>

    <template #actions>
      <v-row class="px-5 border-t-2 py-5 ga-5">
        <v-spacer />

        <v-btn variant="text" color="error" @click="onClose"> Close </v-btn>

        <v-btn variant="flat" color="primary" @click="onSubmit()">
          Submit
        </v-btn>
      </v-row>
    </template>
  </BaseDialog>
</template>

<script setup>
import { useAssetStore, useAuthStore } from '~/store';

const assetStore = useAssetStore();
const authStore = useAuthStore();

const title = computed(() => {
  if (assetStore.modal.type == 'create') {
    return 'Register Asset';
  } else if (assetStore.modal.type == 'edit') {
    return 'Edit Asset';
  } else if (assetStore.modal.type == 'create.portfolio') {
    return 'Create Portfolio';
  } else {
    return 'Edit Portfolio';
  }
});

const isPorfolio = computed(() => {
  return assetStore.modal.type?.includes('portfolio');
});

function onSubmit() {
  if (assetStore.modal.type == 'create') {
    if (authStore.isAdmin) {
      // Market Operator: The company id is defined in the modal
      console.log('---->  ', assetStore?.modal?.item?.company);

      assetStore.registerAsset(assetStore?.modal?.item?.company);
    } else {
      // FSP has the company id on their auth data
      assetStore.registerAsset(authStore?.user?.usr_company?.cmp_id);
    }
  } else if (assetStore.modal.type == 'edit') {
    //! Must check
    //! Admin/Market Operator Must have the ability to edit asset
    if (authStore.isAdmin) {
      // Market Operator: The company id is defined in the modal
      assetStore.updateAsset(assetStore?.modal?.item?.company?.cmp_id);
    } else {
      // FSP has the company id on their auth data
      assetStore.updateAsset(authStore?.user?.usr_company?.cmp_id);
    }
    // assetStore.updateAsset(authStore?.user?.usr_company?.cmp_id);
  } else if (assetStore.modal.type == 'create.portfolio') {
    assetStore.createPortfolio();
  }
}

function onClose() {
  assetStore.modal = {
    type: null,
    status: false,
    item: {},
  };
}
</script>
