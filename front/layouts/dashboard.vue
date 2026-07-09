<template>
  <v-main :class="$options.name">
    <app-bar />
    <v-container fluid class="w-100 d-flex justify-end pr-7 pb-0 mb-0">
      <the-notification></the-notification>
    </v-container>
    <slot />
    <the-toast />
  </v-main>
</template>

<script>
import { onMounted } from 'vue';
import appBar from '~/components/base/appBar/the-appbar.vue';
import theToast from '~/components/base/the-toast.vue';
import theNotification from '~/components/notification/appBar.vue';

export default {
  components: {
    appBar,
    theToast,
    theNotification,
  },
  name: 'dashboardLayout',
  setup() {
    onMounted(() => {});
  },
};
</script>

<style lang="scss">
.dashboardLayout {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>
