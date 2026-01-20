<template>
  <div>
    <v-tabs
      v-model="tab"
      center-active
      class="text-primary tabNodes"
      grow
      slider-color="secondary"
      opacity="0.5"
    >
      <v-tab
        v-for="(curve, index) in marketStore.orders.aggregatedCurves"
        :key="index"
        :value="index"
        class="custom__font_xl_sb"
      >
        {{ curve.node.nd_name }}
      </v-tab>
    </v-tabs>

    <v-tabs-window v-model="tab">
      <v-tabs-window-item
        v-for="(curve, index) in marketStore.orders.aggregatedCurves"
        :key="index"
        :value="index"
      >
        <div
          style="height: 80vh"
          class="m-2 d-flex flex-column justify-space-between"
        >
          <div class="d-inline-flex h-10 justify-end items-center">
            <v-btn
              variant="text"
              color="primary"
              size="small"
              @click="clickOpen(curve)"
            >
              <v-icon class="mx-2">mdi-eye</v-icon>
              <span>Watch Points</span>
            </v-btn>
          </div>
          <MtusDetailsCurvesDiagram :curve="curve" />
        </div>
      </v-tabs-window-item>
    </v-tabs-window>

    <!-- Single modal outside v-for -->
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
import { useAuthStore, useMarketStore } from '~/store';

const marketStore = useMarketStore();
const authStore = useAuthStore();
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

<style lang="scss">
.tabNodes {
  box-shadow: 0px 4px 6px rgba(38, 168, 130, 0.1);
}
</style>
