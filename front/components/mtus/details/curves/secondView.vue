<template>
  <div style="height: 85vh">
    <v-row class="h-10">
      <v-col
        v-for="(curve, index) in marketStore.orders.aggregatedCurves"
        :key="curve.agcp_id"
        cols="6"
      >
        <!-- {{ curve }} -->
        <v-card>
          <v-card-text>
            <MtusDetailsCurvesDiagram :curve="curve" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <MtusDetailsCurvesModal
      :key="key"
      :curve="selectedCurve"
      :status="status"
      @close="clickClose"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useMarketStore } from '~/store';

const marketStore = useMarketStore();
const tab = ref(0);
const key = ref(0);
const status = ref(false);
const selectedCurve = ref(null);

function clickOpen(curve) {
  selectedCurve.value = curve;
  status.value = true;
  key.value += 1;
}

function clickClose() {
  selectedCurve.value = null;
  status.value = false;
  key.value += 1;
}
</script>
