<template>
  <div
    :class="[
      'w-100 d-flex flex-column ga-4 TemplateList h-100',
      containerClassName,
    ]"
  >
    <slot name="top" />

    <div
      v-if="items?.length > 0"
      class="overflow-y-auto d-flex ga-3 flex-column flex-grow-1"
    >
      <v-sheet
        v-for="(item, key) in items"
        :key="key"
        :color="color"
        class="d-flex ga-3 px-2 py-1 mx-3 align-center TemplateList__row"
        :rounded="rounded"
      >
        <slot :item="item" />
      </v-sheet>
    </div>

    <div v-else class="custom__font_l_sb text-center my-20 text-primary">
      {{ noDataText }}
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps({
  items: {
    type: Array as PropType<any[]>,
    required: true,
  },
  color: {
    type: String,
    default: '#EFEFEF80',
  },
  containerClassName: {
    type: String,
    default: undefined,
  },
  noDataText: {
    type: String,
    default: '',
  },
  rounded: {
    type: String,
    defualt: 'xl',
  },
});
</script>

<style lang="scss">
.TemplateList {
  ::-webkit-scrollbar {
    /* Define the thickness */
    width: 10px;
    height: 5px;
    background: #efefef80;
  }
  ::-webkit-scrollbar-thumb {
    background: #efefef !important;
  }

  /* Handle on hover */
  ::-webkit-scrollbar-thumb:hover {
    background: rgba(38, 168, 130, 0.5) !important;
  }

  &__row .actionHoverEffect {
    visibility: hidden;
  }
  &__row:hover .actionHoverEffect {
    visibility: visible;
  }

  &__row:has(.selected) {
    background: #eeded880 !important;
  }

  &__row:hover {
    background: rgba(38, 168, 130, 0.2) !important;
    border-left: 3px solid #26a882 !important;
    border-right: 3px solid #26a882 !important;
  }
}
</style>
