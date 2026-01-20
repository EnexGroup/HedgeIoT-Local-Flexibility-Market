<template>
  <BaseContainer>
    <template #top>
      <v-row class="d-flex flex-row justify-space-between items-center px-4">
        <div class="d-flex flex-column align-start gap-2 pb-4">
          <div class="d-flex flex-row">
            <span class="custom__font_h1_sb text-primary">
              Results for {{ formattedDate }}
            </span>
          </div>
          <div class="ml-1 justify-center d-flex">
            <BaseFieldsInput
              v-model="settlementStore.filters.search"
              label="Search"
              clearable
              variant="outlined"
              density="compact"
              rounded="xl"
              size="x-small"
              width="250"
              placeholder="Search"
              prepend-inner-icon="mdi-magnify"
            ></BaseFieldsInput>
          </div>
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
      </v-row>
    </template>

    <BaseTableMain
      :headers="headers"
      :items="settlementStore.getOrdersByFilter"
      :loading="settlementStore.loading"
    >
      <template #item.portfolio.prtf_name="{ value }">
        {{ value ?? '-' }}
      </template>

      <template #item.mtu="{ value }">
        <v-btn
          variant="text"
          color="primary"
          @click="navigateToMtu(value.mtu_id)"
        >
          {{ value.mtu_id }}:
          {{
            new Date(value.mtu_from).toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            })
          }}
          -
          {{
            new Date(value.mtu_to).toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            })
          }}
        </v-btn>
      </template>

      <template #item.ord_clearing_price="{ value }">
        {{ value }} €/MWh
      </template>

      <template #item.ord_clearing_quantity="{ value }">
        {{ value }} KWh
      </template>

      <template #item.ord_clearing_welfare="{ value }">
        {{ value }} €
      </template>
    </BaseTableMain>
  </BaseContainer>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/store/auth';
import { useSettlementStore } from '@/store/settlement';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const { formattedDate, companyId } = defineProps<{
  formattedDate: string;
  companyId?: number | null;
}>();
const settlementStore = useSettlementStore();

const router = useRouter();

const onBack = () => {
  router.push('/results');
};

const navigateToMtu = (mtuId: number) => {
  router.push(`/mtus/${mtuId}`);
};

onMounted(() => {
  console.log('Daily.vue runs:', formattedDate);
  // const companyId = authStore.user?.usr_company?.cmp_id;

  if (companyId) {
    settlementStore.loadCompanysSettlementResultsByDate(
      companyId,
      formattedDate
    );
  }
});

const headers = [
  {
    title: 'ID',
    value: 'ord_id',
    align: 'center',
    sortable: true,
  },
  {
    title: 'Name',
    value: 'ord_name',
    align: 'center',
    sortable: true,
  },
  {
    title: 'Direction',
    value: 'ord_direction',
    align: 'center',
    sortable: true,
  },
  {
    title: 'Product Type',
    value: 'ord_product_type',
    align: 'start',
    sortable: false,
  },
  {
    title: 'Status',
    value: 'ord_status',
    align: 'center',
    sortable: true,
  },
  {
    title: 'MTU',
    value: 'mtu',
    align: 'center',
    sortable: true,
  },
  {
    title: 'Node',
    value: 'node.nd_name',
    align: 'center',
    sortable: true,
  },
  {
    title: 'Portfolio',
    value: 'portfolio.prtf_name',
    align: 'center',
    sortable: true,
  },

  {
    title: 'Clearing Price',
    value: 'ord_clearing_price',
    align: 'center',
    sortable: true,
  },
  {
    title: 'Clearing Quantity',
    value: 'ord_clearing_quantity',
    align: 'center',
    sortable: true,
  },
  {
    title: 'Clearing welfare',
    value: 'ord_clearing_welfare',
    align: 'center',
    sortable: true,
  },

  {
    value: 'actions',
    sortable: false,
  },
];
</script>
