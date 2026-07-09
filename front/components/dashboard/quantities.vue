<template>
  <div class="px-5 h-full flex flex-col min-h-0">
    <div class="flex-1 overflow-hidden min-h-0">
      <apexchart
        height="100%"
        type="line"
        :options="chartOptions"
        :series="chartSeries"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useAnalyticsStore } from '~/store';

const analyticsStore = useAnalyticsStore();

// // Ensure data is loaded
// onBeforeMount(async () => {
//   if (Object.keys(analyticsStore.quantity).length === 0) {
//     await analyticsStore.fetchAnalyticsData();
//   }
// });

// Calculate time labels for each MTU
const timeLabels = computed(() => {
  return Array.from({ length: 96 }, (_, i) => {
    const hours = Math.floor((i * 15) / 60);
    const minutes = (i * 15) % 60;
    return `MTU ${i + 1}  ${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')} - ${
      minutes === 45
        ? `${(hours + 1).toString().padStart(2, '0')}:00`
        : `${hours.toString().padStart(2, '0')}:${(minutes + 15)
            .toString()
            .padStart(2, '0')}`
    }`;
  });
});

// Convert the quantity data into the series format required by ApexCharts
const chartSeries = computed(() => {
  if (
    !analyticsStore.quantity ||
    Object.keys(analyticsStore.quantity).length === 0
  ) {
    return [];
  }

  // Create data for each node
  return [
    {
      name: 'Node 1',
      data: analyticsStore.quantity['1'] || Array(96).fill(0),
    },
    {
      name: 'Node 2',
      data: analyticsStore.quantity['2'] || Array(96).fill(0),
    },
    {
      name: 'Node 3',
      data: analyticsStore.quantity['3'] || Array(96).fill(0),
    },
    {
      name: 'Node 4',
      data: analyticsStore.quantity['4'] || Array(96).fill(0),
    },
  ];
});

// Chart options
const chartOptions = computed(() => {
  return {
    chart: {
      type: 'line',
      zoom: {
        enabled: true,
      },
      toolbar: {
        show: true,
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'smooth',
      width: 3,
    },
    colors: ['#26A882', '#80C943', '#FFC105', '#FF6B6B'],
    title: {
      text: 'Node Quantities per MTU',
      align: 'center',
      style: {
        color: '#26A882',
        fontSize: 20,
      },
    },
    grid: {
      borderColor: '#e7e7e7',
      row: {
        opacity: 0.5,
      },
    },
    markers: {
      size: 3,
      colors: ['#26A882', '#80C943', '#FFC105', '#FF6B6B'],
      strokeColors: ['#26A882', '#80C943', '#FFC105', '#FF6B6B'],
    },
    xaxis: {
      title: {
        text: 'MTU Number',
      },
      categories: Array.from({ length: 96 }, (_, i) => i + 1),
    },
    yaxis: {
      title: {
        text: 'Quantity (MW)',
      },
      min: 0,
      decimalsInFloat: 2,
      forceNiceScale: true,
    },
    legend: {
      position: 'top',
      horizontalAlign: 'start',
      floating: false,
      offsetY: -10,
    },
    tooltip: {
      shared: true,
      intersect: false,
      x: {
        formatter: function (val, opts) {
          const index = opts.dataPointIndex;
          if (index >= 0 && index < timeLabels.value.length) {
            return timeLabels.value[index];
          }
          return `MTU ${val}`;
        },
      },
      y: {
        formatter: function (value) {
          return value === 0 ? '0 MW' : `${value.toLocaleString()} MW`;
        },
      },
    },
  };
});
</script>

<style scoped>
.v-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.v-card-text {
  flex-grow: 1;
}
</style>
