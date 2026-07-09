<template>
  <div class="">
    <v-chip
      v-if="isOpen"
      width="80"
      color="primary"
      class="d-flex justify-center custom__font_xs_r"
    >
      {{ GateStatus.GATE_OPEN }}
    </v-chip>
    <v-chip
      v-else-if="gateStatus === GateStatus.GAET_NOT_OPEN_YET"
      :width="80"
      :color="'warning'"
      class="d-flex justify-center custom__font_xs_r"
    >
      {{ gateStatus }}
    </v-chip>
    <v-chip
      v-else
      :width="80"
      :color="'error'"
      class="d-flex justify-center custom__font_xs_r"
    >
      {{ gateStatus }}
    </v-chip>
  </div>
</template>

<script setup>
import useCurrentTime from '~/composables/currentTime';
import { GateStatus } from '~/types/timeframes';

const { currentTime } = useCurrentTime();
const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
});

const isOpen = computed(() => {
  const fromTime = getDateTime(props.item.tradingWindow.twd_from);
  const toTime = getDateTime(props.item.tradingWindow.twd_to);
  const current = currentTime.value;

  if (current >= fromTime && current <= toTime) {
    return true;
  } else {
    return false;
  }
});

const gateStatus = computed(() => {
  const fromTime = getDateTime(props.item.tradingWindow.twd_from);
  const toTime = getDateTime(props.item.tradingWindow.twd_to);
  const current = currentTime.value;

  if (current < fromTime) {
    return GateStatus.GAET_NOT_OPEN_YET;
  } else if (current > toTime) {
    return GateStatus.GATE_CLOSED;
  } else {
    return GateStatus.GATE_OPEN;
  }
});
</script>
