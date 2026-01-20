<template>
  <BaseContainer title="Market Time Units" color="white" class="px-10 py-5">
    <MtusGrid />
    <MtusModalsOrder v-if="marketStore.orders.modal.status" />
  </BaseContainer>
</template>

<script setup>
import { useMarketStore } from '~/store';

const marketStore = useMarketStore();

const formatDate = (date) => {
  const day = String(date.getDate()).padStart(2, '0'); // Add leading zero
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

watch(
  () => marketStore.timeframes.filters.date,
  () => {
    marketStore.listMtus(
      formatDate(marketStore.timeframes.filters.date),
      formatDate(marketStore.timeframes.filters.date)
    );
  },
  { deep: true }
);

onBeforeMount(() => {
  const date = new Date();
  const loadDate = formatDate(date);
  marketStore.listMtus(loadDate);
});
</script>
