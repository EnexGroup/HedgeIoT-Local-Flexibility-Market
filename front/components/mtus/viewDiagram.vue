<template>
  <div class="h-full">
    <div
      class="d-inline-flex pt-5 px-5"
      style="display: flex; justify-content: space-between; width: 100%"
    >
      {{ data }}
      <div class="d-flex items-center justify-center">
        <v-btn-toggle v-model="timeframeStore.filters.date">
          <v-btn
            color="primary"
            style="
              border-top-left-radius: 20px !important;
              border-bottom-left-radius: 20px !important;
            "
            :value="getRelativeDate(-1)"
            >Today's MTU</v-btn
          >
          <v-btn
            style="
              border-top-right-radius: 20px !important;
              border-bottom-right-radius: 20px !important;
            "
            color="primary"
            :value="getRelativeDate(0)"
            >Tomorrow's MTU</v-btn
          >
        </v-btn-toggle>
      </div>
      <div class="d-flex justify-end">
        <v-btn-toggle v-model="timeframeStore.display">
          <v-btn
            style="
              border-top-left-radius: 20px !important;
              border-bottom-right-radius: 20px !important;
            "
            color="primary"
            value="grid"
            variant="text"
          >
            <v-icon>mdi-view-grid</v-icon>
          </v-btn>
          <v-btn
            style="
              border-top-right-radius: 20px !important;
              border-bottom-right-radius: 20px !important;
            "
            color="primary"
            value="diagram"
            variant="flat"
          >
            <v-icon>mdi-chart-line</v-icon>
          </v-btn>
        </v-btn-toggle>
      </div>
    </div>

    <!-- Add a dynamic key to force re-render -->
    <v-container style="height: 85vh">
      <apexchart
        :key="chartKey"
        @click="clickOnChart"
        :options="chartOptions"
        :series="data"
        height="100%"
      />
    </v-container>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useTimeframeStore } from '~/store/timeframe';

const timeframeStore = useTimeframeStore();

// Reactive variable for the current time
const now = ref(new Date());
const timezoneOffset = new Date().getTimezoneOffset() * 60000;

// Key for forcing the chart to re-render
const chartKey = ref(0);

// Interval for updating the time and forcing re-render every 1 minute
let updateInterval = null;

onMounted(() => {
  updateInterval = setInterval(() => {
    now.value = new Date();
    chartKey.value += 1; // Update the key to force re-render
  }, 300000); // 1 minute = 60000 milliseconds * 5 minutes
});

onUnmounted(() => {
  if (updateInterval) {
    clearInterval(updateInterval);
  }
});

// Get the selected date filter
const selectedDate = computed(() => timeframeStore.filters.date);

// Dynamic `before` and `after` values based on the selected date
const before = computed(() => {
  return selectedDate.value.getDate() === getRelativeDate(-1).getDate()
    ? 10 * 60 * 60 * 1000 // Today's MTU: 5 hours before
    : 3 * 60 * 60 * 1000; // Tomorrow's MTU: 12 hours before (example)
});

const after = computed(() => {
  if (selectedDate.value.getDate() === getRelativeDate(-1).getDate()) {
    // Today's MTU: 35 hours after
    return 18 * 60 * 60 * 1000 * 1.4;
  } else {
    // Tomorrow's MTU: Reach until the end of the next day
    const tomorrow = getRelativeDate(1); // Start of tomorrow
    const endOfNextDay = new Date(tomorrow);
    endOfNextDay.setDate(tomorrow.getDate());
    endOfNextDay.setHours(23, 59, 59, 999);
    return endOfNextDay.getTime() - now.value.getTime() + timezoneOffset;
  }
});

function getRelativeDate(daysOffset) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(0, 0, 0, 0);
  return date;
}

// Dynamic chart options based on 'now' and selected before/after values
const chartOptions = computed(() => ({
  chart: {
    type: 'rangeBar',
    zoom: { enabled: false },
    pan: { enabled: false },
    toolbar: { show: false },
  },
  plotOptions: {
    bar: { horizontal: true, barHeight: '100%' },
  },
  // dataLabels: {
  //   enabled: true,
  //   formatter: (val, opts) => `MTU ${opts.dataPointIndex + 1}`,
  //   style: { colors: ['#f3f4f5', '#ffff'] },
  // },
  legend: {
    show: true,
    showForSingleSeries: false,
    position: 'top',
    horizontalAlign: 'right',
    fontSize: '20px',
  },
  colors: ['#FFC105', '#26A882'],
  xaxis: {
    type: 'datetime',
    min: now.value.getTime() - timezoneOffset - before.value,
    max: now.value.getTime() - timezoneOffset + after.value,
  },
  // tooltip: {
  //   custom: ({ series, seriesIndex, dataPointIndex, w }) => {
  //     const data = w.globals.initialSeries[seriesIndex].data[dataPointIndex];
  //     return data.type === 'Trading Window'
  //       ? `
  //         <v-row class='p-5 custom__font_l_sb text-primary'>
  //           ${data.type} for ${data.x}
  //         </v-row>
  //         <v-row class='px-5 py-2 custom__font_n_m '>
  //           From: ${getFormatedDate(
  //             data.y[0]
  //           )} @ <span class="text-primary">${getDisplayTime(data.y[0])}</span>
  //         </v-row>
  //         <v-row class='px-5 py-2 custom__font_n_m '>
  //           To: ${getFormatedDate(
  //             data.y[1]
  //           )} @ <span class="text-primary">${getDisplayTime(data.y[1])}</span>
  //         </v-row>
  //       `
  //       : `
  //         <v-row class='p-5 custom__font_l_sb text-secondary'>
  //           ${data.x}
  //         </v-row>
  //         <v-row class='px-5 py-2 custom__font_n_m '>
  //           From: ${getFormatedDate(
  //             data.y[0]
  //           )} @ <span class="text-secondary">${getDisplayTime(
  //           data.y[0]
  //         )}</span>
  //         </v-row>
  //         <v-row class='px-5 py-2 custom__font_n_m '>
  //           To: ${getFormatedDate(
  //             data.y[1]
  //           )} @ <span class="text-secondary">${getDisplayTime(
  //           data.y[1]
  //         )}</span>
  //         </v-row>
  //       `;
  //   },
  // },
  annotations: {
    xaxis: [
      {
        x: now.value.getTime() - timezoneOffset,
        strokeDashArray: 10,
        borderColor: '#FFC105',
        strokeWidth: 10,
        label: {
          text: 'Now',
          position: 'top',
          offsetY: -40,
          style: {
            color: '#fff',
            background: '#FFC105',
            fontSize: '12px',
            fontWeight: 'bold',
          },
        },
      },
    ],
  },
}));

const data = computed(() => {
  return timeframeStore.getTDnMTUsDiagramData;
});

function clickOnChart(event, chartContext, opts) {
  console.log(event, chartContext, opts);
}
</script>
