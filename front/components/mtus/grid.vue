<template>
  <v-skeleton-loader
    v-if="marketStore.timeframes.loading"
    type="table"
    class="my-5"
  />

  <BaseGrid
    v-else
    :cols="2"
    :sm="6"
    :md="3"
    :items="items"
    :no-data-text="noDataText"
    containerClassName="overflow-y-auto"
    class="px-5"
  >
    <template #top>
      <div
        class="d-inline-flex pt-5 px-5"
        style="display: flex; justify-content: space-between; width: 100%"
      >
        <div class="d-flex justify-center ga-5">
          <v-btn-toggle
            v-model="marketStore.timeframes.filters.open"
            rounded="0"
          >
            <v-btn
              variant="flat"
              color="primary"
              :value="false"
              height="40"
              rounded="0"
              style="
                border-top-left-radius: 20px !important;
                border-bottom-left-radius: 20px !important;
              "
              >All</v-btn
            >
            <v-btn
              variant="flat"
              color="primary"
              :value="true"
              height="40"
              rounded="0"
              style="
                border-top-right-radius: 20px !important;
                border-bottom-right-radius: 20px !important;
              "
              >Open</v-btn
            >
          </v-btn-toggle>
          <div style="width: 270px" class="d-flex justify-start">
            <BaseFieldsDate
              v-model="marketStore.timeframes.filters.date"
              variant="outlined"
              label="Delivery Day (D)"
              density="compact"
              rounded="xl"
            />
          </div>
        </div>
      </div>
    </template>

    <template #default="{ item }">
      <MtusCard
        :item="item"
        :class="{
          selected: marketStore?.timeframes.selectedMtu?.mtu_id === item.mtu_id,
        }"
      />
    </template>
  </BaseGrid>
</template>

<script setup>
import { useCompanyStore, useMarketStore } from '~/store';

const marketStore = useMarketStore();

const companyStore = useCompanyStore();

const noDataText = computed(() => {
  if (marketStore.timeframes.filters.open) {
    return `There are no OPEN MTUs for this day.`;
  }
  return `There are no MTUs for this day.`;
});

const items = computed(() => {
  return marketStore.getMtus;
});

onBeforeMount(() => {
  marketStore.loadPortfoliosAndNode();
  companyStore.list();
});
</script>
