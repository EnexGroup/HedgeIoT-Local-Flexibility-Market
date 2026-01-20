<template>
  <v-card
    color="bg-lighten"
    variant="elevated"
    :class="[
      'ma-4 rounded-xl',
      isSelected ? 'selected-card' : 'unselected-card',
    ]"
    height="180"
    width="400"
    @click="toggle"
  >
    <v-card-title class="bg-primary text-white">
      <v-row
        class="p-2 justify-center align-center w-100 d-flex custom__font_xl_sb"
      >
        <span>{{ formatReferenceDate(item.stlrs_reference_day) }}</span>
      </v-row>
    </v-card-title>

    <v-card-text class="py-2 text-primary">
      <v-row class="pt-3 p-1 gap-5 custom__font_n_r">
        <div>Total Quantity Bought:</div>
        <div>{{ formatNumber(item.stlrs_quantity_buy) }} KWh</div>
      </v-row>
      <v-row class="p-1 gap-5 custom__font_n_r">
        <div>Total Quantity Sold:</div>
        <div>{{ formatNumber(item.stlrs_quantity_sell) }} KWh</div>
      </v-row>
      <v-row class="p-1 gap-5 custom__font_n_r">
        <div>Total Amount:</div>
        <div>{{ formatNumber(item.stlrs_total_daily_amount) }} €</div>
      </v-row>
      <v-row
        v-if="
          Number(item.stlrs_total_daily_amount) !== 0 ||
          Number(item.stlrs_quantity_sell) !== 0 ||
          Number(item.stlrs_quantity_buy) !== 0
        "
        class="p-2 w-100 d-flex justify-center"
      >
        <v-btn
          variant="text"
          size="x-small"
          color="primary"
          @click.stop="
            navigateToResults(item?.company?.cmp_id, item.stlrs_reference_day)
          "
        >
          See More...
        </v-btn>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup>
defineProps({
  isSelected: {
    type: Boolean,
    required: true,
  },
  toggle: {
    type: Function,
    required: true,
  },
  item: {
    type: Object, //todo: might need to make it specific
    required: true,
  },
});

// Use the number formatting composable
const { formatNumber } = useNumberFormat();

// Navigation function
const navigateToResults = (companyId, referenceDay) => {
  if (!referenceDay) return;

  const date = new Date(referenceDay);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  const formattedDate = `${day}${month}${year}`;
  navigateTo(`/results/${companyId}/${formattedDate}`);
};

// Format the reference date to display as "Tue, 12 Oct 2025"
const formatReferenceDate = (dateString) => {
  if (!dateString) return '';

  const date = new Date(dateString);
  const options = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };

  return date.toLocaleDateString('en-GB', options);
};
</script>

<style scoped>
.selected-card {
  box-shadow: 0 0 10px rgba(38, 168, 130, 0.5) !important;
  transition: box-shadow 0.3s ease;
}

.unselected-card {
  box-shadow: 0 0 2px rgba(38, 168, 130, 0.5) !important;
  transition: box-shadow 0.3s ease;
}
</style>
