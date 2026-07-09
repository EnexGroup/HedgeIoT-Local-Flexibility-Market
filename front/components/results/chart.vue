<template>
  <div
    class="w-100 px-5"
    style="
      height: 100%;
      min-height: 500px;
      display: flex;
      flex-direction: column;
    "
  >
    <ClientOnly>
      <!-- Quantities Chart -->
      <div style="height: 47%; margin-bottom: 2rem">
        <apexchart
          v-if="quantitySeries && quantitySeries.length > 0"
          type="line"
          height="100%"
          :options="quantityChartOptions"
          :series="quantitySeries"
        />
        <div v-else class="no-data-message">
          <p>No quantity data available</p>
        </div>
      </div>

      <!-- Amount Chart -->
      <div style="height: 47%">
        <apexchart
          v-if="amountSeries && amountSeries.length > 0"
          type="line"
          height="100%"
          :options="amountChartOptions"
          :series="amountSeries"
        />
        <div v-else class="no-data-message">
          <p>No amount data available</p>
        </div>
      </div>
      <template #fallback>
        <div class="loading-charts">
          <p>Loading charts...</p>
        </div>
      </template>
    </ClientOnly>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';

// Define props
const props = defineProps({
  settlementResults: {
    type: Array,
    default: () => [],
  },
});

// Set global ApexCharts options for synchronized charts on component mount
onMounted(() => {
  if (process.client && typeof window !== 'undefined') {
    window.Apex = {
      chart: {
        height: '100%',
        zoom: {
          enabled: true,
          type: 'x',
          autoScaleYaxis: true,
        },
        toolbar: {
          autoSelected: 'zoom',
        },
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: 'smooth',
        width: 3,
      },
      markers: {
        size: 4,
        colors: undefined,
        strokeColors: '#fff',
        strokeWidth: 2,
        strokeOpacity: 0.9,
        strokeDashArray: 0,
        fillOpacity: 1,
        discrete: [],
        shape: 'circle',
        radius: 2,
        offsetX: 0,
        offsetY: 0,
        showNullDataPoints: true,
        hover: {
          size: 6,
          sizeOffset: 3,
        },
      },
      grid: {
        show: true,
        borderColor: '#e7e7e7',
        row: {
          colors: ['#f3f3f3', 'transparent'],
          opacity: 0.5,
        },
      },
      legend: {
        position: 'top',
        horizontalAlign: 'center',
        offsetY: -10,
      },
      tooltip: {
        shared: true,
        intersect: false,
        x: {
          format: 'dd/MM/yy',
        },
      },
    };
  }
});

// Compute quantity series data from settlement results
const quantitySeries = computed(() => {
  const results = props.settlementResults;

  if (!results || results.length === 0) {
    return [
      {
        name: 'Quantity Buy (KWh)',
        data: [],
      },
      {
        name: 'Quantity Sell (KWh)',
        data: [],
      },
    ];
  }

  // Sort results by date (oldest first)
  const sortedResults = [...results].sort(
    (a, b) =>
      new Date(a.stlrs_reference_day).getTime() -
      new Date(b.stlrs_reference_day).getTime()
  );

  return [
    {
      name: 'Quantity Buy (KWh)',
      data: sortedResults.map((result) => Number(result.stlrs_quantity_buy)),
    },
    {
      name: 'Quantity Sell (KWh)',
      data: sortedResults.map((result) => Number(result.stlrs_quantity_sell)),
    },
  ];
});

// Compute amount series data from settlement results
const amountSeries = computed(() => {
  const results = props.settlementResults;

  if (!results || results.length === 0) {
    return [
      {
        name: 'Total Amount (€)',
        data: [],
      },
    ];
  }

  // Sort results by date (oldest first)
  const sortedResults = [...results].sort(
    (a, b) =>
      new Date(a.stlrs_reference_day).getTime() -
      new Date(b.stlrs_reference_day).getTime()
  );

  return [
    {
      name: 'Total Amount (€)',
      data: sortedResults.map((result) =>
        Number(result.stlrs_total_daily_amount)
      ),
    },
  ];
});

// Generate date categories from settlement results
const generateCategories = computed(() => {
  const results = props.settlementResults;

  if (!results || results.length === 0) {
    return [];
  }

  // Sort results by date and format for display
  const sortedResults = [...results].sort(
    (a, b) =>
      new Date(a.stlrs_reference_day).getTime() -
      new Date(b.stlrs_reference_day).getTime()
  );

  return sortedResults.map((result) => {
    const date = new Date(result.stlrs_reference_day);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
  });
});

// Get today's date string for marking
const getTodayDateString = () => {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const year = String(today.getFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
};

const todayDateString = getTodayDateString();

const quantityChartOptions = computed(() => ({
  chart: {
    id: 'quantity-chart',
    group: 'settlement-charts',
    type: 'line',
  },
  xaxis: {
    categories: generateCategories.value,
    labels: {
      rotate: -45,
      rotateAlways: true,
    },
    // Show last 30 days by default
    min: Math.max(0, generateCategories.value.length - 30),
    max: generateCategories.value.length,
  },
  yaxis: {
    title: {
      text: 'Quantity (KWh)',
      style: {
        color: '#26A882',
      },
    },
    labels: {
      minWidth: 60,
      formatter: (value) => `${Number(value).toFixed(2)} KWh`,
      style: {
        colors: '#26A882',
      },
    },
  },
  colors: ['#26A882', '#FFC105'], // Green as main, Yellow as secondary
  title: {
    text: 'Daily Quantities - Buy vs Sell',
    align: 'center',
    style: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#26A882',
    },
  },
  subtitle: {
    text: 'Daily quantities of energy bought and sold',
    align: 'center',
    style: {
      fontSize: '14px',
      color: '#666',
    },
  },
  annotations: {
    xaxis: [
      {
        x: todayDateString,
        borderColor: '#26A882',
        borderWidth: 2,
        label: {
          text: 'Today',
          style: {
            color: '#fff',
            background: '#26A882',
            fontSize: '12px',
            fontWeight: 'bold',
          },
          orientation: 'horizontal',
          position: 'top',
          offsetY: -10,
        },
      },
    ],
  },
}));

const amountChartOptions = computed(() => ({
  chart: {
    id: 'amount-chart',
    group: 'settlement-charts',
    type: 'line',
  },
  xaxis: {
    categories: generateCategories.value,
    labels: {
      rotate: -45,
      rotateAlways: true,
    },
    // Show last 30 days by default
    min: Math.max(0, generateCategories.value.length - 30),
    max: generateCategories.value.length,
  },
  yaxis: {
    title: {
      text: 'Amount (€)',
      style: {
        color: '#26A882',
      },
    },
    labels: {
      minWidth: 60,
      formatter: (value) => `€${Number(value).toFixed(2)}`,
      style: {
        colors: '#26A882',
      },
    },
  },
  colors: ['#26A882', '#FFC105'], // Green as main color
  title: {
    text: 'Daily Settlement Amounts',
    align: 'center',
    style: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#26A882',
    },
  },
  subtitle: {
    text: 'Total daily settlement amounts in euros',
    align: 'center',
    style: {
      fontSize: '14px',
      color: '#666',
    },
  },
  annotations: {
    xaxis: [
      {
        x: todayDateString,
        borderColor: '#FFC105',
        borderWidth: 2,
        label: {
          text: 'Today',
          style: {
            color: '#fff',
            background: '#FFC105',
            fontSize: '12px',
            fontWeight: 'bold',
          },
          orientation: 'horizontal',
          position: 'top',
          offsetY: -10,
        },
      },
    ],
  },
}));
</script>

<style scoped>
.no-data-message {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
  font-style: italic;
}

.loading-charts {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 500px;
  color: #666;
  font-size: 1.1rem;
}
</style>
