<template>
  <v-container class="m-0 p-0">
    <v-row class="align-center justify-start text-start p-0 m-0">
      <v-col cols="9">
        <v-tooltip :text="item?.name || '-'" location="right">
          <template v-slot:activator="{ props }">
            <span v-bind="props" class="custom__font_s_r text-lighgray">
              {{ truncateFileName(item?.name) ?? '-' }}
            </span>
          </template>
        </v-tooltip>
      </v-col>
      <v-col cols="3">
        <v-btn
          v-if="item?.name"
          size="x-small"
          color="primary"
          variant="text"
          @click="onClick"
          ><v-icon>mdi-eye</v-icon></v-btn
        >
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
const props = defineProps({
  item: {
    type: Object,
    default: () => {},
  },
});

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

function onClick() {
  // on click open item on new tab
  // open props item in new tab
  if (props.item instanceof File) {
    const url = URL.createObjectURL(props.item);
    window.open(url, '_blank');
  } else {
    console.error('Item is not a File instance');
  }
}
</script>
