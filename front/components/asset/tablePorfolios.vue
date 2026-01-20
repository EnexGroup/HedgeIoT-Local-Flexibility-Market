<template>
  <BaseTableMain
    :items="assetStore.portfolios"
    :loading="assetStore.loading"
    :headers="headers"
  >
    <template #item.prtf_assets="{ value }">
      {{ value?.length ?? 0 }}
    </template>

    <template #item.actions="{ item }">
      <div>
        <v-btn variant="text" color="primary" @click="addAsset(item)">
          <v-icon>mdi-plus</v-icon>
        </v-btn>
        <v-btn variant="text" color="error" @click="deletePortfolio(item)">
          <v-icon>mdi-delete</v-icon>
        </v-btn>
      </div>
    </template>
  </BaseTableMain>
</template>

<script setup>
import { useAuthStore } from '~/store';
import { useAssetStore } from '~/store/asset';

const assetStore = useAssetStore();
const authStore = useAuthStore();

const headers = [
  { title: 'ID', value: 'prtf_id', sortable: true, align: 'start' },
  { title: 'Name', value: 'prtf_name', sortable: true, align: 'center' },
  { title: 'Node', value: 'prtf_node.nd_name', align: 'center' },
  { title: 'Company', value: 'prtf_company.cmp_name', align: 'center' },
  { title: '#Assets', value: 'prtf_assets', align: 'center' },
  { value: 'actions', sortable: false, align: 'center' },
  {},
];

function deletePortfolio(item) {
  console.log('deletePortfolio', item);
  assetStore.modal = {
    type: 'delete.portfolio',
    status: true,
    loading: false,
    item: item,
  };
}

function addAsset(item) {}

onMounted(() => {
  if (authStore.isFSP) {
    const companyId = authStore.user.usr_company.cmp_id;
    assetStore.listCompanyPortfolios(companyId);
  } else {
    assetStore.listPortfolios();
  }
});
</script>
