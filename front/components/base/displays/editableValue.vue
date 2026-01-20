<template>
  <v-skeleton-loader v-if="loading" type="text" class="my-5" />
  <v-container v-else>
    <v-row v-if="editFlag">
      <v-text-field v-model="modelValue" variant="underlined" />
      <v-btn
        color="primary"
        variant="text"
        size="x-small"
        icon="mdi-check"
        @click="submitEdit"
      />
      <v-btn
        color="error"
        variant="text"
        size="x-small"
        icon="mdi-close"
        @click="closeEdit"
      />
    </v-row>

    <v-row class="d-inline-flex w-100 justify-between" v-else>
      <span class="custom__font_xl_m text-primary">
        {{ modelValue }}
      </span>
      <v-btn
        v-if="!notEditable"
        color="primary"
        variant="text"
        size="x-small"
        icon="mdi-pencil"
        @click="onEdit"
        class="justify-end"
      />
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
const editFlag = ref(false);
const emits = defineEmits(['submit:edit']);

function onEdit() {
  editFlag.value = true;
}

function closeEdit() {
  editFlag.value = false;
}

function submitEdit() {
  emits('submit:edit', modelValue.value);
  closeEdit();
}

const props = defineProps({
  value: {
    type: String,
    default: 'VALUE',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  notEditable: {
    type: Boolean,
    default: false,
  },
});

const modelValue = ref(props.value);
</script>
