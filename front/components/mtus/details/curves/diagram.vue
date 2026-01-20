<template>
  <div class="w-100" style="height: 75vh">
    <apexchart :options="chartOptions" :series="seriesData" height="100%" />
  </div>
</template>

<script setup>
const props = defineProps({
  curve: {
    type: Object,
    required: true,
  },
});
import { ref } from 'vue';

const chartOptions = ref({
  chart: {
    type: 'line',
    height: 150,
  },
  title: {
    text: `Aggregated Curvers per Node`,
    align: 'center',
    style: {
      color: '#26A882',
      fontSize: 18,
    },
  },
  colors: ['#26A882', '#FFC105'],
  grid: {
    show: true,
    borderColor: '#FFC105',
    strokeDashArray: 3,
  },
  fill: {
    type: 'dash',
    opacity: 0.8,
  },
  legend: {
    position: 'top',
    horizontalAlign: 'left',
    // fontSize: '20px',
    // useSeriesColors: true,
    // clusterGroupedSeriesOrientation: 'horizontal',
    itemMargin: {
      vertical: 10,
    },
  },
  // title: {
  //   text: `${curve.agcp_node.nd_name} ${curve.agcp_mtu.mtu_id}`,
  // },
  stroke: {
    curve: 'stepline',
  },
  series: [],
  xaxis: {
    type: 'numeric',
    title: {
      text: 'Quantity (MW)',
      style: { color: '#26A882', fontSize: '15px', fontWeight: 600 },
    },
  },
  yaxis: {
    title: {
      text: 'Price (€)',
      style: { color: '#26A882', fontSize: '15px', fontWeight: 600 },
    },
  },
  tooltip: {
    enabled: true,
    followCursor: false,
    intersect: false,
    custom: ({ series, seriesIndex, dataPointIndex, w }) => {
      const data = w.globals.initialSeries[seriesIndex].data[dataPointIndex];
      return `
        <div class=" d-flex flex-column"
          style="color:  ${w.globals.colors[seriesIndex]};"
        >
          <div style="background:  ${w.globals.colors[seriesIndex]};" class="px-5 py-2 text-white custom__font_m_sb"> ${w.globals.initialSeries[seriesIndex].name} Step </div>
          <div class="px-5 py-2">Quantity: ${data.x} MW</div>
          <div class="px-5 py-2"> Price: ${data.y} €/MWh</div>
        </div>

      `;
    },
  },
});

const seriesData = computed(() => {
  const buyPoints = [];
  const sellPoints = [];
  let xBuy = 0;

  buyPoints.push({ x: 0.0, y: 500.0, marker: false });
  for (const item of props.curve.buy) {
    const price = Number(item.agcp_price);
    const quantity = Number(item.agcp_differential_quantity);

    // Add two points to create the step for buy curve
    buyPoints.push({ x: Number(xBuy).toFixed(2), y: price, marker: false }); // Start of the step
    buyPoints.push({
      x: Number(xBuy + quantity).toFixed(2),
      y: price,
      marker: false,
    }); // End of the step

    // Update x to the end of the current step
    xBuy = xBuy + quantity;
  }
  buyPoints.push({ x: Number(xBuy), y: -500.0, marker: false });

  let xSell = 0;
  sellPoints.push({ x: 0.0, y: -500.0, marker: false });
  for (const item of props.curve.sell) {
    const price = Number(item.agcp_price);
    const quantity = Number(item.agcp_differential_quantity);

    // Add two points to create the step for sell curve
    sellPoints.push({ x: Number(xSell).toFixed(2), y: price, marker: false }); // Start of the step
    sellPoints.push({
      x: Number(xSell + quantity).toFixed(2),
      y: price,
      marker: false,
    }); // End of the step

    // Update x to the end of the current step
    xSell = xSell + quantity;
  }
  sellPoints.push({ x: Number(xSell), y: 500.0, marker: false });

  return [
    {
      name: `Buy Curve`,
      data: buyPoints,
    },
    {
      name: `Sell Curve`,
      data: sellPoints,
    },
  ];
});
</script>
