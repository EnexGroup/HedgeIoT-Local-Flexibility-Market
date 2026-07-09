<template>
  <div :class="['TemplateGrid', 'h-full flex flex-col', containerClassName]">
    <slot name="top" />

    <div class="flex-1 overflow-auto min-h-0">
      <v-row no-gutters v-if="items?.length > 0">
        <v-col
          v-for="(item, key) in items"
          :key="key"
          class="bg-white"
          :cols="cols"
          :sm="sm"
          :md="md"
        >
          <div class="TemplateGrid__card ma-3 bg-gray-50 rounded-lg">
            <slot :item="item" />
          </div>
        </v-col>
      </v-row>

      <div v-else class="text-center py-20">
        {{ noDataText }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PropType } from 'vue';

defineProps({
  items: {
    type: Array as PropType<any[]>,
    required: true,
  },
  cols: {
    type: Number as PropType<number>,
    default: 3,
  },
  sm: {
    type: Number as PropType<number>,
    default: undefined,
  },
  md: {
    type: Number as PropType<number>,
    default: undefined,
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
@import '~/assets/styles/variables.scss';

.TemplateGrid {
  ::-webkit-scrollbar {
    /* Define the thickness */
    width: 10px;
    height: 5px;
    background: #efefef80;
  }
  ::-webkit-scrollbar-thumb {
    background: #efefef !important;
  }

  &__card .actionHoverEffect {
    visibility: hidden;
  }
  &__card:hover .actionHoverEffect {
    visibility: visible;
  }

  &__card:has(.selected) {
    background: rgba(38, 168, 130, 0.2) !important;
  }

  &__card:hover {
    // background-color: #26a88222 !important;
    border-left: 3px solid #26a882 !important ;
    border-right: 3px solid #26a882 !important ;
  }
}
</style>
