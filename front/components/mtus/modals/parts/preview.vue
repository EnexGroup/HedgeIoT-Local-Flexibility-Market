<template>
  <v-sheet>
    <v-row>
      <v-col cols="6" class="d-flex flex-column ga-2">
        <div class="custom__font_l_sb text-primary text-center py-3">
          {{ item.ord_name }}
        </div>
        <div class="custom__font_m_n text-primary text-center">
          {{ item.ord_direction }} - {{ item.ord_product_type }}
        </div>

        <div class="d-inline-flex ga-3 p-3">
          <span class="custom__font_l_sb p-2"> Portfolio: </span>

          <span class="custom__font_l_n p-2">
            {{
              item?.ord_portfolio?.prtf_name ??
              marketStore.orders.modal.portfolios?.find(
                (portfolio) => portfolio.prtf_id === item.ord_fk_prtf_id
              )?.prtf_name ??
              '-'
            }}
          </span>
        </div>
        <div class="d-inline-flex ga-3 p-3">
          <span class="custom__font_l_sb p-2"> Node: </span>
          <span class="custom__font_l_n p-2">
            {{
              item?.ord_node?.nd_name ??
              marketStore.orders.modal.nodes?.find(
                (node) => node.nd_id === item.ord_fk_nd_id
              )?.nd_name ??
              '-'
            }}</span
          >
        </div>

        <v-sheet class="p-3">
          <v-row
            class="custom__font_l_sb bg-primary text-center px-2 my-2 rounded-full"
          >
            <v-col cols="6" class="text-center">Price</v-col>
            <v-col cols="6" class="text-center">Quantity</v-col>
          </v-row>

          <!-- <v-row class="custom__font_l_sb text-primary"> -->
          <v-row
            class="custom__font_s_sb text-center mx-4 text-primary border-b border-primary"
            v-for="(pair, index) in item.ord_price_quantity_pairs"
            :key="index"
          >
            <v-col cols="6" class="">{{ pair.price }} €</v-col>
            <v-col cols="6">{{ pair.quantity }} MW</v-col>
          </v-row>
        </v-sheet>
      </v-col>
      <v-col cols="6">
        <MtusModalsPartsPricePairDiagram :pairs="item.ord_price_quantity_pairs"
      /></v-col>
    </v-row>
  </v-sheet>
</template>

<script setup>
import { useAuthStore, useMarketStore } from '~/store';

const authStore = useAuthStore();
const marketStore = useMarketStore();
const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
});
</script>
