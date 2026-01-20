<template>
  <v-card
    class="cardDisplay"
    elevation="0"
    :width="width"
    style="height: fit-content"
  >
    <v-card-title class="card__title">
      <slot name="title"> {{ title }}</slot>
    </v-card-title>

    <v-card-text class="card__content">
      <v-row>
        <slot>
          <v-col :cols="cols" v-for="header in headers" :key="header.value">
            <div class="d-flex flex-column">
              <span class="custom__font_s_sb text-primary">{{
                header.title
              }}</span>
              <BaseCardDisplayFile
                v-if="header?.type === 'file'"
                :item="values[header.value]"
              />
              <span v-else class="custom__font_s_r text-lighgray">{{
                values[header.value]
              }}</span>
            </div>
          </v-col>
        </slot>
      </v-row>
    </v-card-text>

    <v-card-actions><slot name="actions" /></v-card-actions>
  </v-card>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
  headers: {
    type: Array,
    default: () => [],
  },
  values: {
    type: Array,
    default: () => [],
  },
  cols: {
    type: Number,
    default: 12,
  },
  width: {
    type: Number,
    default: 300,
  },
});
</script>

<style lang="scss">
.cardDisplay {
  background: linear-gradient(
    40deg,
    rgba(255, 193, 5, 0.2) 0%,
    rgba(38, 168, 130, 0.2) 70%
  ) !important;
}
</style>
