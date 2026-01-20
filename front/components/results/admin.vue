<template>
  <v-container fluid class="h-100 pa-4">
    <v-tabs v-model="activeTab" color="primary" class="mb-4 rounded-lg">
      <v-tab
        v-for="item in allCompaniesSettlementResults"
        :value="item.cmp_id"
        :key="item.cmp_id"
      >
        {{ item?.cmp_name ?? 'error' }}
      </v-tab>
    </v-tabs>

    <v-tabs-window v-model="activeTab" class="h-100">
      <v-tabs-window-item
        v-for="item in allCompaniesSettlementResults"
        :key="item.cmp_id"
        :value="item.cmp_id"
        class="h-100"
      >
        <v-row
          class="bg-white mb-4 rounded-xl"
          style="height: 300px; min-height: 300px"
        >
          <v-col cols="12" class="d-flex flex-column pa-2">
            <div class="px-4 pt-3 text-center custom__font_xl_sb text-primary">
              Daily Settlement Results
            </div>
            <div class="flex-grow-1">
              <ResultsCarousel :settlement-results="item.settlement_results" />
            </div>
          </v-col>
        </v-row>
        <v-row
          class="bg-white rounded-xl"
          style="height: calc(100vh - 420px); min-height: 600px"
        >
          <v-col cols="12" class="pa-2">
            <div style="height: 100%; width: 100%">
              <ResultsChart :settlement-results="item.settlement_results" />
            </div>
          </v-col>
        </v-row>
      </v-tabs-window-item>
    </v-tabs-window>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useSettlementStore } from '../../store/settlement';
import type { AllCompaniesSettlementResults } from '../../types/settlement';

const settlementStore = useSettlementStore();

// Ensure we're working with AllCompaniesSettlementResults array
const allCompaniesSettlementResults = computed(() => {
  const results = settlementStore.settlementResults;
  return Array.isArray(results)
    ? (results as AllCompaniesSettlementResults[])
    : [];
});

const activeTab = ref(allCompaniesSettlementResults.value[0]?.cmp_id ?? null);

// Watch for changes in settlement results and always set to first tab
watch(
  allCompaniesSettlementResults,
  (newResults) => {
    if (newResults.length > 0) {
      activeTab.value = newResults[0].cmp_id;
    }
  },
  { immediate: true }
);
</script>
