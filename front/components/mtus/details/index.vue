<template>
  <BaseContainer
    color="white"
    class="px-3 py-2 rounded-lg"
    :loading="marketStore.orders.loading"
  >
    <template #top>
      <div class="d-flex flex-row justify-space-between items-center p-4">
        <div class="d-flex flex-column">
          <span class="custom__font_s_sb text-primary"> {{ date }} </span>
          <span class="custom__font_xl_sb text-primary">
            {{ pageTitle }}
          </span>
        </div>

        <div class="justify-self-end">
          <v-btn
            size="x-large"
            variant="text"
            color="primary"
            rounded="pill"
            @click="onBack"
            ><v-icon>mdi-arrow-left</v-icon>Back</v-btn
          >
        </div>
      </div>
    </template>

    <div class="h-100 rounded-xl">
      <v-tabs
        v-model="tab"
        color="white"
        density="compact"
        grow
        bg-color="primary"
        slider-color="secondary"
        opacity="0.5"
        class="tabOrders mb-2 rounded-t-xl"
      >
        <v-tab class="rounded-xl rotated-tab" value="0"> Orders </v-tab>
        <v-tab
          class="rounded-xl rotated-tab"
          value="1"
          :disabled="isOpen || !hasOrders"
        >
          Curves
        </v-tab>
        <v-tab
          class="rounded-xl rotated-tab"
          value="2"
          :disabled="isOpen || !hasOrders"
        >
          Results</v-tab
        >
      </v-tabs>
      <v-tabs-window v-model="tab" class="h-100 w-100 rounded-l-xl">
        <v-tabs-window-item value="0">
          <MtusDetailsOrders />
        </v-tabs-window-item>
        <v-tabs-window-item value="1">
          <MtusDetailsCurves />
          <!-- <MtusDetailsCurvesSecondView /> -->
        </v-tabs-window-item>

        <v-tabs-window-item value="2">
          <MtusDetailsResultsFsp v-if="authStore.isFSP" />
          <MtusDetailsResultsSo v-else-if="authStore.isSystemOperator" />
          <MtusDetailsResults v-else />
        </v-tabs-window-item>
      </v-tabs-window>
    </div>

    <MtusModalsOrderPreview
      v-if="
        marketStore.orders.modal.type == 'preview' &&
        marketStore.orders.modal.status
      "
    />
    <MtusModalsOrder
      v-if="
        marketStore.orders.modal.type == 'edit' &&
        marketStore.orders.modal.status
      "
    />

    <MtusModalsOrderDelete
      v-if="
        marketStore.orders.modal.type == 'delete' &&
        marketStore.orders.modal.status
      "
    />
  </BaseContainer>
</template>

<script setup>
import useCurrentTime from '~/composables/currentTime';
import { useAuthStore, useMarketStore } from '~/store';

const { currentTime } = useCurrentTime();

const authStore = useAuthStore();
const marketStore = useMarketStore();
const router = useRouter();

const tab = ref(0);

const props = defineProps({
  mtuId: {
    type: Number,
    required: true,
  },
});

const orders = computed(() => marketStore.orders.orders);

const isOpen = computed(() => {
  const item = marketStore.timeframes.selectedMtu;
  const fromTime = getDateTime(item.tradingWindow.twd_from);
  const toTime = getDateTime(item.tradingWindow.twd_to);

  return currentTime.value >= fromTime && currentTime.value <= toTime;
});

const hasOrders = computed(() => {
  const length = orders.value?.length;
  if (!length) return false;
  if (length > 0) return true;
  return false;
});

const date = computed(() => {
  try {
    const item = marketStore.timeframes.selectedMtu;
    const from = new Date(item?.mtu_from);

    const options = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };
    const date = new Intl.DateTimeFormat('en-US', options).format(from);

    return date;
  } catch (e) {
    console.log(e);
    return 'Error Date';
  }
});

const pageTitle = computed(() => {
  try {
    const item = marketStore.timeframes.selectedMtu;

    const from = new Date(item.mtu_from);
    const to = new Date(item.mtu_to);

    const fromTime = from.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const toTime = to.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const dailyId = getMTUsNumber(item);

    return `MTU ${dailyId} ${fromTime} - ${toTime}`;
  } catch (e) {
    console.log(e);
    return 'Error Title';
  }
});

function onBack() {
  marketStore.timeframes.selectedMtu = null;
  router.push('/mtus');
}

const loadData = () => {
  marketStore.loadMtu(props.mtuId);
  marketStore.listMTUsOrders(props.mtuId);
  marketStore.listMtusAggrCurves(props.mtuId);
};

onBeforeMount(() => {
  loadData();
});
</script>
