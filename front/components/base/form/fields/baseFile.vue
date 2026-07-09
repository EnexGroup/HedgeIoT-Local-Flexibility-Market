<template>
  <v-file-input
    dense
    variant="outlined"
    clearable
    label="File input"
    :model-value="modelValue"
    @update:model-value="handleFileChange"
  >
    <template #selection="{ fileNames }">
      <v-tooltip
        v-for="(fileName, index) in fileNames"
        :key="index"
        :text="fileName"
        location="top"
      >
        <template v-slot:activator="{ props }">
          <v-chip
            v-bind="props"
            color="primary"
            variant="text"
            size="small"
            label
            class="me-2"
          >
            {{ truncateFileName(fileName) }}
          </v-chip>
        </template>
      </v-tooltip>
    </template>
  </v-file-input>
</template>

<script setup>
const props = defineProps({
  modelValue: {
    type: [File, Array],
    default: null,
  },
});

const emit = defineEmits(['update:modelValue']);

const handleFileChange = (files) => {
  emit('update:modelValue', files);
};

const truncateFileName = (fileName) => {
  if (!fileName) return '';

  // Get file name without extension
  const lastDotIndex = fileName.lastIndexOf('.');
  const nameWithoutExt =
    lastDotIndex > 0 ? fileName.substring(0, lastDotIndex) : fileName;
  const extension = lastDotIndex > 0 ? fileName.substring(lastDotIndex) : '';

  // If name (without extension) is longer than 15 characters, truncate it
  if (nameWithoutExt.length > 15) {
    return nameWithoutExt.substring(0, 15) + '...' + extension;
  }

  return fileName;
};
</script>
