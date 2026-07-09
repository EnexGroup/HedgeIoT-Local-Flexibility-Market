<template>
  <v-chip :color="badgeColor" class="pill" variant="tonal" elevation="0">
    <div color="transparent" class="px-3 py-2 custom__font_s_m text-center">
      {{ text }}
    </div>
  </v-chip>
</template>

<script setup lang="ts">
const statusColor = {
  primary: ['ACTIVE'],
  error: ['REJECTED'],
  grey: ['INACTIVE'],
  // purple: [NContractStatus.WITHDRAWN],
  // blue: [NContractStatus.NO_RESPONSE],
  warning: ['PENDING'],
};

const text = computed(() => {
  // if ([NContractStatus.REJECTED].includes(props.status)) {
  //   return 'Rejected';
  // } else if ([NContractStatus.WITHDRAWN].includes(props.status)) {
  //   return 'Withdrawn';
  // } else if (NContractStatus.NO_RESPONSE === props.status) {
  //   return 'No Response';
  // } else if (NContractStatus.PENDING_RESPONSE === props.status) {
  //   return 'Pending Response';
  // } else if (NContractStatus.ACCEPTED === props.status) {
  //   return 'Accepted';
  // }

  return props.status;
});

//Define badge color.
const badgeColor = computed(() => {
  for (const color in statusColor) {
    if (statusColor[color].includes(props.status)) {
      return color;
    }
  }
  return 'pink'; // or a default color if needed
});

const props = defineProps({
  status: {
    type: String,
    required: true,
  },
});
</script>
