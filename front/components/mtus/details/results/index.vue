<template>
  <div class="d-flex flex-column justify-space-bewteen">
    <div class="p-10 d-flex flex-row justify-space-between ga-10">
      <div
        class="d-flex flex-column justify-center align-center h-100 w-100 bg rounded-xl shadow-md p-10"
      >
        <div class="custom__font_xl_sb text-primary">Clearing Prices</div>
        <apexchart
          width="400px"
          :key="priceKey"
          :options="priceNwelfareOptions"
          :series="clearingPrices.series"
        />
      </div>
      <div
        class="d-flex flex-column justify-center align-center p-10 h-100 w-100 rounded-xl shadow-md"
      >
        <div class="custom__font_xl_sb text-primary text-center w-100">
          Welfare
        </div>
        <apexchart
          width="400px"
          :key="welfareKey"
          :options="priceNwelfareOptions"
          :series="welfare.series"
        />
      </div>

      <div
        class="d-flex flex-column justify-center h-100 w-100 text-primary text-center items-center rounded-xl shadow-md p-10"
      >
        <div
          class="d-flex flex-column w-80 justify-center"
          style="height: 300px"
        >
          <div class="custom__font_h1_sb">{{ orders.length }}</div>
          <div class="custom__font_m_n">Orders in this MTU</div>
        </div>
      </div>
    </div>
    <div class="p-10">
      <apexchart
        height="400"
        :key="chartKey"
        :options="options"
        :series="results.series"
      />
    </div>
  </div>
</template>

<script setup>
import { useMarketStore } from '~/store';

const marketStore = useMarketStore();
const orders = marketStore.orders.orders?.sort(
  (a, b) => a.ord_node.nd_id - b.ord_node.nd_id
);
const chartKey = ref(0);
const welfareKey = ref(0);
const priceKey = ref(0);

const categories = computed(() => {
  const nodes = orders.map((order) => order.ord_node.nd_name) ?? ['error'];
  return [...new Set(nodes)];
});

const clearingPrices = computed(() => {
  const pricesPerNode = new Array(categories.value.length).fill(0);

  orders.forEach((order) => {
    const index = categories.value.indexOf(order.ord_node.nd_name);
    if (index !== -1) {
      pricesPerNode[index] = order.ord_clearing_price;
    }
  });

  return {
    series: [
      {
        name: 'Clearing Price',
        data: pricesPerNode,
      },
    ],
  };
});

const welfare = computed(() => {
  const welfarePerNode = new Array(categories.value.length).fill(0);

  orders.forEach((order) => {
    const index = categories.value.indexOf(order.ord_node.nd_name);
    if (index !== -1) {
      welfarePerNode[index] = order.ord_clearing_welfare;
    }
  });

  return {
    series: [
      {
        name: 'welfare',
        data: welfarePerNode,
      },
    ],
  };
});

const results = computed(() => {
  const clearingQuantityPerNode = new Array(4).fill(0);

  const totalBuy = new Array(4).fill(0);
  const totalSell = new Array(4).fill(0);

  orders.forEach((order) => {
    if (order.ord_direction == 'BUY') {
      const index = categories.value.indexOf(order.ord_node.nd_name);

      if (index !== -1) {
        totalBuy[index] += Number(
          order.ord_price_quantity_pairs.reduce(
            (sum, pair) => sum + pair.quantity,
            0
          )
        ).toFixed(2);
        clearingQuantityPerNode[index] += Number(order.ord_clearing_quantity);
        clearingQuantityPerNode[index] = Number(
          clearingQuantityPerNode[index]
        ).toFixed(2);
      }
    } else {
      const index = categories.value.indexOf(order.ord_node.nd_name);
      if (index !== -1) {
        totalSell[index] += Number(
          order.ord_price_quantity_pairs.reduce(
            (sum, pair) => sum + pair.quantity,
            0
          )
        ).toFixed(2);
        // clearingQuantityPerNode[index] = Number(
        //   clearingQuantityPerNode[index] + order.ord_clearing_quantity
        // ).toFixed(2);
      }
    }
  });

  return {
    series: [
      {
        name: 'Total Buy',
        data: totalBuy,
      },
      {
        name: 'Total Sell',
        data: totalSell,
      },
      {
        name: 'Clearing Quantity',
        data: clearingQuantityPerNode,
      },
    ],
  };
});

const options = {
  title: {
    text: `Flexibility Sell, Buy & Cleared per Node`,
    align: 'center',
    style: {
      color: '#26A882',
      fontSize: 20,
    },
  },
  legend: {
    position: 'top',
    horizontalAlign: 'center',
    offsetY: -10,
  },
  dataLabels: {
    position: 'top',
    formatter: function (value) {
      return `${Number(value).toFixed(2)} MW`;
    },
  },

  chart: {
    height: 350,
    type: 'bar',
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
  colors: ['#26A882', '#80C943', '#FFC105'],
  tooltip: {
    y: {
      formatter: function (value) {
        return `${Number(value).toFixed(2)} MW`;
      },
    },
  },
  xaxis: {
    // position: 'top',
    style: {
      colors: ['#26A882'],
    },
    title: {
      text: 'Nodes',
      offsetY: -10,
      style: { color: '#26A882' },
    },
    categories: categories.value,
  },
  yaxis: {
    title: {
      text: 'Quantity',
      style: { color: '#26A882' },
    },
  },
};

const priceNwelfareOptions = {
  chart: {
    height: 35,
    type: 'bar',
    zoom: {
      enabled: false,
    },
  },
  dataLabels: {
    enabled: true,
    formatter: function (val) {
      return Number(val).toLocaleString();
    },
    rotate: -45,
    style: {
      fontSize: '11px',
      colors: ['white'],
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
  colors: ['#26A882'],
  stroke: {
    curve: 'straight',
  },

  grid: {
    row: {
      colors: ['#f3f3f3', 'transparent'], // takes an array which will be repeated on columns
      opacity: 0.5,
    },
  },
  xaxis: {
    categories: categories.value,
  },
};
</script>

<style lang="scss">
.resultsTable {
  padding: 10px;
  // border-radius: 20px;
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
    overflow-x: auto;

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
