<template>
  <!-- {{ data }} -->
  <apexchart :key="key" :options="chartOptions" :series="data" height="100%" />
</template>

<script setup>
import { useMarketStore } from '~/store';

const marketStore = useMarketStore();

const props = defineProps({
  pairs: {
    type: Array,
    required: true,
  },
});

const data = computed(() => {
  const result = [];
  let x = 0;
  for (const item of props.pairs) {
    const { price, quantity } = item;

    // Add two points to create the step
    result.push({ x: x, y: price, marker: true }); // Start of the step
    result.push({ x: x + quantity, y: price, marker: true }); // End of the step

    // Update x to the end of the current step
    x = x + quantity;
  }

  return [
    {
      name: 'Price Quantity Pairs',
      data: result,
    },
  ];
});

const chartOptions = computed(() => ({
  chart: {
    type: 'line',
    // height: 350,
    zoom: { enabled: false },
    pan: { enabled: true },
    toolbar: { show: false },
  },
  stroke: {
    curve: 'stepline',
  },
  markers: {
    size: 0, // Size of the markers to always show points
    hover: {
      sizeOffset: 0,
    },
    discrete: data.value[0].data
      .filter((point) => point.marker)
      .map((point) => ({
        seriesIndex: 0,
        dataPointIndex: data.value[0].data.indexOf(point),
        fillColor: '#26A882',
        strokeColor: '#26A882',
        size: 2,
      })),
  },

  colors: ['#26A882'],
  yaxis: {
    title: {
      text: 'Price (€)',
      style: { color: '#26A882', fontSize: '15px', fontWeight: 600 },
    },

    labels: {
      show: true,
      formatter: function (value) {
        return value.toFixed(0); // Format X-axis labels as integers
      },
    },
    min: -Math.max(...props.pairs.map((item) => Math.abs(item.price))) - 5,
    max: Math.max(...props.pairs.map((item) => Math.abs(item.price))) + 5,
  },
  grid: {
    show: true,
    borderColor: '#FFC105',
    strokeDashArray: 3,
  },

  xaxis: {
    show: true,
    min: 0,
    max: props.pairs.reduce((sum, item) => sum + item.quantity, 0),
    type: 'numeric',
    title: {
      text: 'Quantity (MW)',
      style: { color: '#26A882', fontSize: '15px', fontWeight: 600 },
    },
  },
  tooltip: {
    enabled: true,
    custom: ({ series, seriesIndex, dataPointIndex, w }) => {
      const data = w.globals.initialSeries[seriesIndex].data[dataPointIndex];
      return `

      `;
    },
  },
  annotations: {
    yaxis: [
      // ...data.value[0].data
      //   .filter((point) => point.marker)
      //   .map((point) => ({
      //     y: point.y,
      //     borderColor: '#26A882',
      //     strokeDashArray: 4,
      //     label: {
      //       text: point.y.toString() + ' €',
      //       style: {
      //         color: '#26A882',
      //         fontSize: '12px',
      //         fontWeight: 600,
      //       },
      //     },
      //   })),
    ],
    xaxis: [
      // {
      //   x: 0, // Draw the X=0 line explicitly
      //   borderColor: '#26A882', // Line color
      //   strokeDashArray: 4, // Dashed line style
      // },
    ],
  },
}));
</script>
