<template>
  <BaseDialog width="1000" :status="status">
    <template #title>
      <div class="d-flex justify-between" style="width: 1000px !important">
        <div class="flex-grow-1 text-center">Curve Details</div>
        <v-btn class="justify-end" variant="icon" @click="onClose">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>
    </template>

    <template #body>
      <div class="px-2">
        <v-row class="text-center text-primary rounded-xl">
          <v-col class="custom__font_l_sb" cols="12"> Node Information</v-col>
        </v-row>
        <v-row class="text-primary text-center">
          <v-col cols="4">
            <span class="custom__font_m_sb">ID:</span> {{ curve.node.nd_id }}
          </v-col>
          <v-col cols="4">
            <span class="custom__font_m_sb">Name:</span>
            {{ curve.node.nd_name }}
          </v-col>
          <v-col cols="4">
            <span class="custom__font_m_sb">Unique Identifier:</span>
            {{ curve.node.nd_unique_identifier }}
          </v-col>
        </v-row>

        <v-row class="text-primary rounded-xl text-center">
          <v-col class="custom__font_l_sb" cols="12"> Buy Curve</v-col>
        </v-row>
        <v-row>
          <v-col cols="12">
            <BaseTableMain
              :items="curve.buy"
              :headers="headers"
              container-name="curveTable"
            >
              <template #item.agcp_price="{ value }">
                {{ value }} €/MWh
              </template>

              <template #item.agcp_quantity="{ value }">
                {{ value }} KWh
              </template>

              <template #item.agcp_differential_quantity="{ value }">
                {{ value }} KWh
              </template>
            </BaseTableMain>
          </v-col>
        </v-row>
        <v-row class="text-primary rounded-xl text-center">
          <v-col class="custom__font_l_sb" cols="12"> Sell Curve</v-col>
        </v-row>
        <v-row>
          <v-col cols="12">
            <BaseTableMain
              :items="curve.sell"
              :headers="headers"
              container-name="curveTable"
            >
              <template #item.agcp_price="{ value }">
                {{ value }} €/MWh
              </template>

              <template #item.agcp_quantity="{ value }">
                {{ value }} KWh
              </template>

              <template #item.agcp_differential_quantity="{ value }">
                {{ value }} KWh
              </template>
            </BaseTableMain>
          </v-col>
        </v-row>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup>
const emits = defineEmits(['close']);

const props = defineProps({
  curve: {
    type: Object,
    required: true,
  },
  status: {
    type: Boolean,
    required: true,
  },
});

const headers = [
  { title: 'ID', value: 'agcp_id', align: 'center' },
  { title: 'Quantity', value: 'agcp_quantity', align: 'center' },
  { title: 'Price', value: 'agcp_price', align: 'center' },
  {
    title: 'Differential Quantity',
    value: 'agcp_differential_quantity',
    align: 'center',
  },
  {
    title: 'Order Name',
    value: 'agcp_order.ord_name',
    align: 'center',
  },
];

function onClose() {
  emits('close');
}
</script>

<style lang="scss">
.curveTable {
  // padding: 10px;
  border-radius: 20px;
  thead {
    margin: 10px;
    font-size: 16px;
    font-weight: bold !important;
    background: linear-gradient(
      90deg,
      rgba(255, 193, 5, 0.2) 20%,
      rgba(38, 168, 130, 0.2) 70%
    );
    color: rgba(38, 168, 130, 1) !important;
  }

  tbody {
    color: rgba(38, 168, 130, 1);
  }

  .v-data-table__tr {
    border: none;
    border-radius: 20px !important;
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
}
</style>
