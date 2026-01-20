<template>
  <v-dialog
    :width="width"
    v-model="dialogStatus"
    class="theDialog"
    persistent
    rounded="xl"
  >
    <v-card class="overflow-y-hidden" rounded="xl">
      <v-card-title class="d-flex bg-primary justify-center py-5">
        <span class="text-white text-center custom__font_xl_sb">
          <slot name="title">
            {{ title }}
          </slot>
        </span>
      </v-card-title>

      <v-card-text class="overflow-x-auto">
        <slot name="body" />
      </v-card-text>

      <v-card-actions class="mb-3 mt-0 mx-5">
        <slot name="actions" />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
const props = defineProps({
  status: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: 'Dialog Title',
  },
  width: {
    type: Number,
    default: 600,
  },
});

const dialogStatus = ref(props?.status ?? false);
</script>

<style lang="scss">
.theDialog {
  &__card {
    &--title {
      background: linear-gradient(
        240deg,
        rgba(255, 193, 5, 1) 0%,
        rgba(38, 168, 130, 1) 70%
      ) !important;
      color: white;
    }

    &--text {
      color: rgba(38, 168, 130, 1) !important;
    }
  }
}
</style>
