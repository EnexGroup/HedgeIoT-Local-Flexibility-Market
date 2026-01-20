<template>
  <div class="w-100 ordersTable h-100 bg-transparent">
    <BaseTableMain
      :headers="headers"
      :items="marketStore.orders.orders"
      :loading="marketStore.orders.loading"
      @click:row="(_, { item }) => clickRow(item)"
      :row-props="selectedOrderMethod"
      :noDataText="noDataText"
    >
      <template #item.actions="{ item }">
        <v-btn variant="text" color="primary">
          <v-icon @click="previewOrder(item)">mdi-eye</v-icon>
        </v-btn>
        <v-btn
          v-if="isOpen && isYourOrder(item)"
          variant="text"
          color="primary"
        >
          <v-icon @click="editOrder(item)">mdi-pencil</v-icon>
        </v-btn>
        <v-btn
          v-if="isOpen && isYourOrder(item)"
          variant="text"
          color="error"
          @click="deleteOrder(item)"
        >
          <v-icon>mdi-delete</v-icon>
        </v-btn>
      </template>

      <template #item.ord_portfolio.prtf_name="{ value }">
        <div class="d-flex justify-center">{{ value ?? '-' }}</div>
      </template>

      <template #item.ord_date_updated="{ value }">
        <BaseDisplaysDateTime :value="value" />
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
  </div>
</template>

<script setup>
import { ref } from 'vue';
import useCurrentTime from '~/composables/currentTime';
import { useAuthStore, useMarketStore } from '~/store';
const { currentTime } = useCurrentTime();

const marketStore = useMarketStore();
const authStore = useAuthStore();
const noDataText = 'No orders found on this MTU';

const selectedOrder = ref(null);

const isOpen = computed(() => {
  const fromTime = getDateTime(
    marketStore.timeframes.selectedMtu.tradingWindow.twd_from
  );
  const toTime = getDateTime(
    marketStore.timeframes.selectedMtu.tradingWindow.twd_to
  );
  const current = currentTime.value;

  if (current >= fromTime && current <= toTime) {
    return true;
  } else {
    return false;
  }
});

const isYourOrder = computed(() => (item) => {
  if (item.ord_company.cmp_id === authStore.user.usr_company.cmp_id) {
    return true;
  }
  return false;
});

function selectedOrderMethod(item) {
  if (selectedOrder.value && selectedOrder.value.ord_id == item.item.ord_id) {
    return { class: 'baseTable__tableRow--highlight' };
  }
  return { class: '' };
}
function clickRow(item) {
  selectedOrder.value = item;
}

onBeforeMount(async () => {
  marketStore.loadPortfoliosAndNode();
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
    title: 'Node',
    value: 'ord_node.nd_name',
    align: 'center',
    sortable: true,
  },
  {
    title: 'Portfolio',
    value: 'ord_portfolio.prtf_name',
    align: 'center',
    sortable: true,
  },
  {
    title: 'Company',
    value: 'ord_company.cmp_name',
    align: 'center',
    sortable: true,
    sortable: true,
  },
  {
    title: 'Updated At',
    value: 'ord_date_updated',
    align: 'center',
    sortable: true,
  },
  ...(isOpen.value
    ? []
    : [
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
      ]),
  {
    value: 'actions',
    sortable: false,
  },
];

function previewOrder(item) {
  marketStore.orders.modal.loading = true;
  marketStore.orders.modal.item = { ...item }; // Spread operator to copy the object
  marketStore.orders.modal.mtu = marketStore.timeframes.selectedMtu;
  marketStore.orders.modal.type = 'preview';
  marketStore.orders.modal.status = true;
}

function editOrder(item) {
  marketStore.orders.modal.loading = true;
  marketStore.orders.modal.item = {
    ...item,
    ord_fk_ast_id: item?.ord_asset?.ast_id,
    ord_fk_nd_id: item.ord_node.nd_id,
  }; // Spread operator to copy the object
  marketStore.orders.modal.mtu = marketStore.timeframes.selectedMtu;
  marketStore.orders.modal.type = 'edit';
  marketStore.orders.modal.status = true;
}

function deleteOrder(item) {
  marketStore.orders.modal.loading = true;
  marketStore.orders.modal.item = { ...item }; // Spread operator to copy the object
  marketStore.orders.modal.mtu = marketStore.timeframes.selectedMtu;
  marketStore.orders.modal.type = 'delete';
  marketStore.orders.modal.status = true;
}
</script>
<style lang="scss">
.ordersTable {
  $border-radius: 0px;
  .baseTable {
    height: 100%;
    // border-radius: 10px;
    min-width: 180px;
    // background-color: transparent;
    background: transparent !important;

    .v-table__wrapper {
      overflow-y: auto;
      height: inherit;
    }

    thead {
      color: rgba(38, 168, 130, 1);
      box-shadow: 0px 4px 6px rgba(38, 168, 130, 0.1);

      background: white !important;
      font-weight: bold !important;

      .v-data-table__td:hover {
        color: rgba(255, 193, 5, 1) !important;
        font-weight: 600;
      }

      :first-child {
        border-top-left-radius: $border-radius;
        border-bottom-left-radius: $border-radius;
      }

      :last-child {
        border-top-right-radius: $border-radius;
        border-bottom-right-radius: $border-radius;
      }
    }

    tbody {
      color: rgba(38, 168, 130, 1);
    }

    td {
      border: none !important;
    }
    td:first-child {
      border-left-style: solid;
      border-top-left-radius: $border-radius;
      border-bottom-left-radius: $border-radius;
    }
    td:last-child {
      border-right-style: solid;
      border-bottom-right-radius: $border-radius;
      border-top-right-radius: $border-radius;
    }

    .v-data-table__tr {
      border: none;
    }
    .v-data-table__td {
      border-color: transparent !important;
    }
    .v-data-table__tr:hover {
      // background:red;
      background: linear-gradient(
        90deg,
        rgba(255, 193, 5, 0.07) 20%,
        rgba(38, 168, 130, 0.07) 70%
      );
    }

    .v-data-table-footer {
      color: rgba(38, 168, 130, 1);
      margin: 0 10px;
      border-top: 1px solid rgba(38, 168, 130, 0.3);

      flex-direction: row-reverse;
      justify-content: end;

      &__items-per-page {
        display: none;
      }

      &__info {
        min-width: 0px;
        margin: 0;
      }

      &__pagination {
        margin-inline-start: 0;
      }
    }

    .v-pagination__list {
      margin: 10px 0;
      border-right: 1px solid rgba(38, 168, 130, 0.2);
      border-left: 1px solid rgba(38, 168, 130, 0.2);
      padding: 0;
    }

    &__tableRow--highlight {
      background: linear-gradient(
        90deg,
        rgba(255, 193, 5, 0.2) 20%,
        rgba(38, 168, 130, 0.2) 70%
      ) !important;
    }
  }
}
</style>
