<template>
  <v-chip size="large">
    <div>
      {{ role?.rl_description }}
    </div>
    <!-- <v-tooltip activator="parent" location="right" open-delay="500">
      <span>{{ role.rl_description }}</span>
    </v-tooltip> -->
  </v-chip>
</template>

<script lang="ts">
import { PropType } from 'vue';
import { Role } from '~/types/auth';

export default {
  props: {
    role: {
      type: Object as PropType<Role>,
      required: true,
    },
  },
};
</script>
