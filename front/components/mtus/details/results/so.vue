<template>
  <div class="p-2" style="height: 85vh">
    <v-row style="height: 100%">
      <v-col cols="12">
        <apexchart
          :key="chartKey"
          :options="options"
          :series="results.series"
          height="100%"
        />
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { useMarketStore } from '~/store';
const marketStore = useMarketStore();
const orders = marketStore.orders.orders?.sort(
  (a, b) => a.ord_node.nd_id - b.ord_node.nd_id
);
const categories = computed(() => {
  const nodes = orders.map((order) => order.ord_node.nd_name) ?? ['error'];
  return nodes;
});

const results = computed(() => {
  const clearingQuantity = orders.map((order) => {
    if (order.ord_direction == 'BUY') return order.ord_clearing_quantity;
    else return -order.ord_clearing_quantity;
  });

  //   const clearingQuantity = [1, 2, 3, 4, 5];\

  const totalQuantities = orders.map((order) => {
    const totalQuantity = order.ord_price_quantity_pairs.reduce(
      (sum, pair) => sum + pair.quantity,
      0
    );
    if (order.ord_direction == 'BUY') return totalQuantity.toFixed(2);
    return -totalQuantity.toFixed(2);
  });
  return {
    series: [
      {
        name: 'Order Quantity',
        data: totalQuantities,
      },
      {
        name: 'Clearing Quantties',
        data: clearingQuantity,
      },
    ],
  };
});

const options = {
  title: {
    text: `Flexibility Requsted & Cleared per Node`,
    align: 'center',
    style: {
      color: '#26A882',
      fontSize: 18,
    },
  },
  subtitle: {
    text: `Possitive quantities for BUY Orders - Negative quantities for SELL Orders`,
    align: 'center',
    style: {
      color: '#26A882',
      fontSize: 12,
    },
  },
  // annotations: {
  //   yaxis: [
  //     {
  //       y: 0,
  //       y2: 9000,
  //       fillColor: '#f6F6f6',
  //       opacity: 0.05,
  //       textAnchor: 'start',

  //       label: {
  //         text: 'Buy',
  //         style: {
  //           fontSize: '16px',
  //           fontWeight: 400,
  //         },
  //       },
  //     },
  //     {
  //       y: -900,
  //       y2: 0,
  //       fillColor: 'F6f6f6',
  //       opacity: 0.05,

  //       label: {
  //         text: 'Sell',
  //         textAnchor: 'start',
  //         position: 'rignt',
  //         style: {
  //           fontSize: '16px',
  //           fontWeight: 400,
  //         },
  //       },
  //     },
  //   ],
  // },
  legend: {
    position: 'top',
    horizontalAlign: 'center',
    offsetY: -10,
  },
  dataLabels: {
    position: 'top',
    formatter: function (value) {
      if (value != 0) return `${Number(value).toFixed(2)} MW`;
    },
  },

  chart: {
    height: 350,
    type: 'bar',
  },
  tooltip: {
    y: {
      formatter: function (value) {
        return `${Number(value).toFixed(2)} MW`;
      },
    },
  },
  plotOptions: {
    bar: {
      horizontal: false,
      columnWidth: '80%',
      borderRadius: 20,
      borderRadiusApplication: 'end',
    },
  },

  stroke: {
    width: 2,
  },
  colors: ['#26A882', '#FFC105'],

  xaxis: {
    // position: 'top',
    style: {
      colors: ['#26A882'],
    },
    title: {
      text: 'Portfolio Names',
      offsetY: -10,
      style: { color: '#26A882' },
    },
    categories: categories.value,
  },
  yaxis: {
    title: {
      text: 'Clearing Quantity',
      style: { color: '#26A882' },
    },
  },
};
</script>
