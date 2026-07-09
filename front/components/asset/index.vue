<template>
  <BaseContainer title="Assets" color="white" class="py-5 px-4">
    <template #top>
      <div
        style="display: flex; justify-content: space-between; width: 100%"
        class="px-4 mb-2 items-center"
      >
        <div class="d-flex custom__font_h1_sb text-primary">Assets</div>

        <div v-if="!authStore.isSystemOperator">
          <v-btn-toggle
            density="compact"
            rounded=""
            v-model="displayType"
            color="primary"
            group
          >
            <v-btn size="small" value="assets"> Assets </v-btn>
            <v-btn size="small" value="porfolios"> Portfolios </v-btn>
          </v-btn-toggle>
        </div>
      </div>
    </template>

    <div class="flex flex-col h-full w-full gap-4 p-4">
      <div class="flex items-center gap-4 flex-shrink-0">
        <div v-if="displayType === 'assets'" class="flex gap-2 items-end">
          <v-select
            v-model="assetStore.filters.ast_status"
            :items="statuses"
            label="Status"
            clearable
            rounded="xl"
            width="200"
            size="x-small"
            density="compact"
            variant="outlined"
            placeholder="Status"
            prepend-inner-icon="mdi-account"
          ></v-select>
          <v-text-field
            v-model="assetStore.filters.search"
            label="Search"
            clearable
            variant="outlined"
            density="compact"
            rounded="xl"
            size="x-small"
            placeholder="Search"
            prepend-inner-icon="mdi-magnify"
          ></v-text-field>
        </div>

        <div class="flex-1" />
        <div class="flex justify-end gap-2">
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            rounded="xl"
            @click="createPortfolio"
            v-if="!authStore.isSystemOperator"
          >
            Add Portfolio
          </v-btn>
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            rounded="xl"
            @click="createAsset"
            v-if="!authStore.isSystemOperator"
          >
            Add Asset
          </v-btn>
        </div>
      </div>
      <div class="flex-1 overflow-hidden min-h-0">
        <AssetTableAssets v-if="displayType == 'assets'" />
        <AssetTablePorfolios v-else />
      </div>
    </div>
    <AssetModalsCreateOrEdit
      v-if="
        assetStore.modal.type?.includes('edit') |
          assetStore.modal.type?.includes('create')
      "
    />
    <AssetModalsDelete v-if="assetStore.modal.type === 'delete'" />
    <AssetModalsDeletePortfolio
      v-if="assetStore.modal.type == 'delete.portfolio'"
    />

    <AssetModalsEvaluateAsset v-if="assetStore.modal.type === 'evaluate'" />
  </BaseContainer>
</template>

<script setup>
//todo: Component must be fuinctional on what to render
import { useAuthStore, useCompanyStore } from '~/store';
import { useAssetStore } from '~/store/asset';
import { TAssetStatus } from '~/types/assets';

const assetStore = useAssetStore();
const authStore = useAuthStore();
const companyStore = useCompanyStore();

const displayType = ref('assets');

const statuses = Object.keys(TAssetStatus);

function createAsset() {
  assetStore.modal = {
    type: 'create',
    status: true,
    loading: false,
    item: {},
  };
}

function createPortfolio() {
  assetStore.modal = {
    type: 'create.portfolio',
    status: true,
    loading: false,
    item: {},
  };
}

onMounted(() => {
  companyStore.list();
  assetStore.listNodes();
  if (authStore.isFSP) {
    //list only this company assets
    const companyId = authStore.user.usr_company.cmp_id;
    assetStore.listCompanyAssets(companyId);
    assetStore.listCompanyPortfolios(companyId);
  } else {
    // if SO | MO list all assets //
    assetStore.list();

    assetStore.listPortfolios();
  }
});
</script>
