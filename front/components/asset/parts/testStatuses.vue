<template>
  <div class="d-inline-flex ga-2">
    <v-chip :color="findColor(item.ast_activation_test)">
      A
      <v-tooltip
        activator="parent"
        :class="findColor(item.ast_activation_test)"
      >
        Activation Test
      </v-tooltip>
    </v-chip>
    <v-chip :color="findColor(item.ast_telemetered)">
      T
      <v-tooltip activator="parent" :class="findColor(item.ast_telemetered)">
        Telemetered Test
      </v-tooltip>
    </v-chip>
    <v-chip :color="findColor(item.ast_submetered)">
      S

      <v-tooltip activator="parent" :class="findColor(item.ast_submetered)">
        Submetered Test
      </v-tooltip>
    </v-chip>
    <v-chip :color="findColor(item.ast_test)">
      O

      <v-tooltip activator="parent" :class="findColor(item.ast_test)">
        Other Tests
      </v-tooltip>
    </v-chip>
  </div>
</template>

<script setup>
const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
});

const statusColor = {
  primary: [true],
  error: [false],
  warning: [null],
};

const findColor = computed(() => (i) => {
  for (const color in statusColor) {
    if (statusColor[color].includes(i)) {
      return color;
    }
  }
  return 'pink'; // or a default color if needed
});
</script>

<style lang="scss">
@import '@/assets/styles/variables.scss';

.v-tooltip.primary > .v-overlay__content {
  background: #26a882 !important; /* or any color you prefer for success */
}

.v-tooltip.error > .v-overlay__content {
  background: #b00020 !important; /* or any color you prefer for error */
}
.v-tooltip.warning > .v-overlay__content {
  background: #fb8c00 !important; /* or any color you prefer for error */
}
</style>
