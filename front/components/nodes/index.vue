<template>
  <BaseContainer title="Nodes" color="white" class="py-5 mx-4">
    <BaseTableMain
      :headers="headers"
      :items="assetStore.nodes"
      :loading="assetStore.loading"
    >
      <template #item.nd_assets="{ item }">
        <span>{{ item.nd_assets.length }}</span>
      </template>

      <template #item.nd_portfolios="{ value }">
        <span>{{ value.length }}</span>
      </template>
    </BaseTableMain>
  </BaseContainer>
</template>

<script setup>
import { useAssetStore } from '~/store/asset';

const assetStore = useAssetStore();

const headers = [
  { title: 'ID', value: 'nd_id', align: 'center' },
  {
    title: 'Unique Identifier',
    value: 'nd_unique_identifier',
    align: 'center',
  },
  { title: 'Name', value: 'nd_name', align: 'center' },
  { title: '# of Porfolios', value: 'nd_portfolios', align: 'center' },
  { title: '# of Assets', value: 'nd_assets', align: 'center' },
  { title: 'Actions', value: 'actions', align: 'center' },
];

onBeforeMount(() => {
  assetStore.listNodes();
});
</script>
