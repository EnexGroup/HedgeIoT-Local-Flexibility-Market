<template>
  <v-container style="min-width: 290px">
    <v-row class="w-100 justify-center items-center">
      <v-col cols="7" class="d-inline-flex justify-start">
        <div class="d-flex flex-row ga-1 custom__font_s_sb">
          <span class="text-grey"> MTU_{{ getMTUsNumber(item) }} </span>
          <span class="text-black">{{ timeRange }}</span>
        </div>
      </v-col>

      <v-col cols="5" class="d-inline-flex justify-space-between">
        <v-btn
          v-if="isOpen || isPassed"
          rounded="pill"
          variant="icon"
          color="primary"
          @click="clickOrders(item)"
        >
          <v-icon>mdi-eye</v-icon>
        </v-btn>
        <v-btn
          v-if="isOpen"
          rounded="pill"
          variant="icon"
          color="primary"
          @click="clickAddOrder(item)"
        >
          <v-icon>mdi-plus</v-icon>
        </v-btn>
        <div class="px-4 d-flex align-center" v-else>
          <v-icon v-if="item.mtu_on_closure_procedure" color="primary">
            mdi-check
          </v-icon>

          <v-icon v-else-if="isPassed" color="warning">
            mdi-clock-outline
          </v-icon>
          <v-tooltip
            v-if="item.mtu_on_closure_procedure || isPassed"
            activator="parent"
            :class="item.mtu_on_closure_procedure ? 'primary' : 'warning'"
          >
            <span v-if="item.mtu_on_closure_procedure">
              Trades have been generated successfully
            </span>
            <span v-else> Trades are being generated </span>
          </v-tooltip>
        </div>
      </v-col>
    </v-row>

    <v-row class="w-100 d-flex justify-center items-center">
      <v-col cols="7" class="ga-4 d-flex flex-column custom__font_s_m">
        <div v-if="isOpen" class="d-inline-flex">
          <span class="text-grey"> Gate Closes: </span>
          <span class="text-primary">{{ gateClose }}</span>
        </div>
        <div v-else-if="isPassed" class="d-inline-flex">
          <span class="text-grey"> Gate Closed: </span>
          <span class="text-error">{{ gateClose }}</span>
        </div>
        <div v-else class="d-inline-flex">
          <span class="text-grey"> Gate Opens: </span>
          <span class="text-warning">{{ gateOpens }}</span>
        </div>
      </v-col>
      <v-col cols="5" class="d-flex flex-column justify-end ga-2">
        <MtusPartsIsGateOpen :item="item" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import useCurrentTime from '~/composables/currentTime';
import { useMarketStore } from '~/store';

const marketStore = useMarketStore();
const { currentTime } = useCurrentTime();
const router = useRouter();

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
});

const isPassed = computed(() => {
  const fromTime = getDateTime(props.item.tradingWindow.twd_from);
  const toTime = getDateTime(props.item.tradingWindow.twd_to);
  return currentTime.value > fromTime && currentTime.value >= toTime;
});

const isOpen = computed(() => {
  const fromTime = getDateTime(props.item.tradingWindow.twd_from);
  const toTime = getDateTime(props.item.tradingWindow.twd_to);

  return currentTime.value >= fromTime && currentTime.value <= toTime;
});

const timeRange = computed(() => {
  const from = getDisplayTime(props.item.mtu_from);
  const to = getDisplayTime(props.item.mtu_to);
  return `${from} - ${to}`;
});

const gateClose = computed(() =>
  getDisplayTime(props.item.tradingWindow.twd_to)
);
const gateOpens = computed(() =>
  getDisplayTime(props.item.tradingWindow.twd_from)
);

function clickOrders(item) {
  marketStore.timeframes.selectedMtu = item;
  marketStore.orders.modal.mtu = item;
  router.push(`/mtus/${item.mtu_id.toString()}`);
}

function clickAddOrder(item) {
  marketStore.orders.modal.loading = true;
  marketStore.orders.modal.mtu = item;
  marketStore.orders.modal.type = 'create';
  marketStore.orders.modal.status = true;
}
</script>

<style lang="scss">
@import '@/assets/styles/variables.scss';

.v-tooltip.primary > .v-overlay__content {
  background: #26a882 !important; /* or any color you prefer for success */
}

.v-tooltip.error > .v-overlay__content {
  background: #b00020 !important; /* or any color you prefer for error */
}
.v-tooltip.warning > .v-overlay__content {
  background: #fb8c00 !important; /* or any color you prefer for error */
}
</style>
