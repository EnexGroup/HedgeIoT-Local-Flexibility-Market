<template>
  <v-container fluid class="h-100 pa-4">
    <v-row
      class="bg-white mb-4 rounded-xl"
      style="height: 300px; min-height: 300px"
    >
      <v-col cols="12" class="d-flex flex-column pa-2">
        <div class="px-4 pt-3 text-center custom__font_xl_sb text-primary">
          Daily Settlement Results
        </div>
        <div class="flex-grow-1">
          <ResultsCarousel
            :settlement-results="settlementStore.settlementResults"
          />
        </div>
      </v-col>
    </v-row>
    <v-row
      class="bg-white rounded-xl"
      style="height: calc(100vh - 380px); min-height: 600px"
    >
      <v-col cols="12" class="pa-2">
        <div style="height: 100%; width: 100%">
          <ResultsChart
            :settlement-results="settlementStore.settlementResults"
          />
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { useSettlementStore } from '../../store/settlement';

const settlementStore = useSettlementStore();
</script>
