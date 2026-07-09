<template>
  <BaseContainer class="px-2" color="#F2F2F2">
    <template #top>
      <div
        style="display: flex; justify-content: space-between; width: 100%"
        class="px-4 mb-2 items-start flex-column"
      >
        <div class="d-flex custom__font_h1_sb text-primary">
          Hedge IoT Dashboard
        </div>
        <div class="custom__font_n_sb text-primary">
          Market Analytics from {{ prevDate }}
        </div>
      </div>
    </template>

    <div class="flex flex-col gap-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          class="flex flex-col justify-center items-center rounded-xl number-card min-h-[150px]"
        >
          <div class="custom__font_h1_sb text-primary">
            {{ Number(analyticsStore.totals?.average_price).toLocaleString() }}
            €/MWh
          </div>
          <div class="text-primary">Average Price</div>
        </div>
        <div
          class="flex flex-col justify-center items-center rounded-xl number-card min-h-[150px]"
        >
          <div class="custom__font_h1_sb text-primary">
            {{
              Number(
                Number(analyticsStore.totals?.total_cleared_quantity) / 4
              ).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })
            }}
            MWh
          </div>
          <div class="text-primary">Total Quantity Cleared</div>
        </div>
        <div
          class="flex flex-col justify-center items-center rounded-xl number-card min-h-[150px]"
        >
          <div class="custom__font_h1_sb text-primary">
            {{
              Number(
                Number(analyticsStore.totals?.total_welfare) / 4
              ).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })
            }}
            €
          </div>
          <div class="text-primary">Total Welfare</div>
        </div>
        <div
          class="flex flex-col justify-center items-center rounded-xl number-card min-h-[150px]"
        >
          <div class="custom__font_h1_sb text-primary">
            {{
              Number(analyticsStore.totals?.number_of_orders).toLocaleString()
            }}
          </div>
          <div class="text-primary">Orders</div>
        </div>
      </div>
      <div class="number-card rounded-xl p-10 flex flex-col min-h-0 flex-1">
        <v-tabs v-model="activeTab" color="primary" class="flex-shrink-0">
          <v-tab value="prices">Prices</v-tab>

          <v-tab value="quantities">Quantities</v-tab>
          <v-tab value="welfare">Welfare</v-tab>
        </v-tabs>

        <v-tabs-window
          v-model="activeTab"
          class="mt-1 flex-1 overflow-hidden min-h-0"
        >
          <v-tabs-window-item value="quantities">
            <div class="tab-content-container h-full overflow-hidden">
              <DashboardQuantities />
            </div>
          </v-tabs-window-item>

          <v-tabs-window-item value="prices">
            <div class="tab-content-container h-full overflow-hidden">
              <DashboardPrices />
            </div>
          </v-tabs-window-item>

          <v-tabs-window-item value="welfare">
            <div class="tab-content-container h-full overflow-hidden">
              <DashboardWelfare />
            </div>
          </v-tabs-window-item>
        </v-tabs-window>
      </div>
    </div>
  </BaseContainer>
</template>

<script setup>
import { computed, onBeforeMount, ref } from 'vue';
import { useAnalyticsStore } from '~/store';

const analyticsStore = useAnalyticsStore();
const activeTab = ref('prices');

const prevDate = computed(() => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  return yesterday.toLocaleDateString('en-GB', options).replace(',', '');
});

onBeforeMount(async () => {
  await analyticsStore.fetchAnalyticsData();
  await analyticsStore.fetchTotalNumbers();
});
</script>
<style lang="scss">
.number-card {
  background: white;
  box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
}
</style>
