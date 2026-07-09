<template>
  <v-row class="my-2 overflow-y-hidden" style="max-height: 600px">
    <v-col cols="6" class="overflow-y-auto" style="height: 570px">
      <div class="custom__font_l_sb text-primary text-center py-3">
        Price Qunatity Pairs ({{ marketStore.orders.modal.item.ord_direction }})
      </div>
      <v-row
        class="my-1 px-1 overflow-y-hidden"
        v-for="(pair, ind) in marketStore.orders.modal.item
          .ord_price_quantity_pairs"
      >
        <v-col cols="5">
          <v-text-field
            v-model.number="pair.price"
            type="number"
            suffix="€"
            label="Price"
            density="compact"
            :rules="[
              (v) =>
                (v >= -500 && v <= 500) || 'Value must be between -500 and 500',
            ]"
          />
        </v-col>
        <v-col cols="5" class="d-flex items-center">
          <v-text-field
            density="compact"
            v-model.number="pair.quantity"
            suffix="MW"
            type="number"
            label="Quantity"
          />
        </v-col>
        <v-col cols="2" class="d-flex items-top">
          <v-btn
            :disabled="
              marketStore.orders.modal.item.ord_price_quantity_pairs.length <= 1
            "
            variant="text"
            color="primary"
            @click="deletePoint(pair)"
          >
            <v-icon> mdi-close </v-icon>
          </v-btn>
        </v-col>
      </v-row>
      <v-row class="d-flex justify-end">
        <v-btn variant="text" color="primary" size="small" @click="addPoint"
          >Add point</v-btn
        >
      </v-row>
    </v-col>
    <v-col cols="6" class="pb-12" style="height: 570px">
      <div class="custom__font_l_sb text-primary text-center py-3">
        Price & Qunatity Graph
      </div>
      <MtusModalsPartsPricePairDiagram
        :pairs="marketStore.orders.modal.item.ord_price_quantity_pairs"
        :key="key"
      />
    </v-col>
  </v-row>
</template>

<script setup>
import { useMarketStore } from '~/store';

const marketStore = useMarketStore();

function addPoint() {
  const lastItem =
    marketStore.orders.modal.item.ord_price_quantity_pairs.slice(-1)[0];

  marketStore.orders.modal.item.ord_price_quantity_pairs.push({
    price: lastItem.price + 1,
    quantity: 0,
  });
  // }
}

function deletePoint(point) {
  marketStore.orders.modal.item.ord_price_quantity_pairs =
    marketStore.orders.modal.item.ord_price_quantity_pairs.filter(
      (item) =>
        !(item.price === point.price && item.quantity === point.quantity)
    );
}

const key = ref(0);

watch(
  () => marketStore.orders.modal.item.ord_price_quantity_pairs,
  () => {
    key.value += 1;
  },
  { deep: true }
);
</script>
