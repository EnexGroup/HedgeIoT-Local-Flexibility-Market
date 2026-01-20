<template>
  <div>
    <v-navigation-drawer
      :class="$options.name"
      v-model="drawer"
      :rail="rail"
      rail-width="70"
      width="300"
      permanent
      @click="closeAppBar"
    >
      <app-bar-avatar />

      <v-divider></v-divider>

      <v-list density="compact" nav :model-value="currentPath">
        <v-list-item
          nav
          link
          v-for="route in routeObject"
          :key="route.path"
          :prepend-icon="route.icon"
          :title="route.text"
          :value="route.path"
          :active="currentPath === route.path"
          rounded="shaped"
          class="px-3"
          @click="() => $router.push(route.path)"
        >
        </v-list-item>
      </v-list>

      <!-- Logo shown at bottom when app bar is expanded -->
      <div v-if="!rail" class="app-logo-container">
        <img src="/logo.png" alt="Hedge IoT Logo" class="app-logo" />
      </div>

      <div
        :class="[' d-flex justify-center align-center']"
        style="
          position: absolute;
          right: -20px;
          top: 50%;
          transform: translateY(-50%);
        "
      >
        <v-btn
          icon
          style="border-left: 4px solid white"
          class="pr-4"
          color="white"
          variant="text"
          height="56"
          width="56"
          @click="toggleMini"
        >
          <v-icon v-if="rail">mdi-chevron-right</v-icon>
          <v-icon v-else>mdi-chevron-left</v-icon>
        </v-btn>
      </div>
    </v-navigation-drawer>
  </div>
</template>

<script>
import generateRoutes from '@/types/routeBuilder.ts';
import { computed, ref } from 'vue';
import { useAuthStore } from '~/store';
import appBarAvatar from './the-appbar.avatar.vue';

export default {
  name: 'appBar',
  components: {
    appBarAvatar,
  },
  setup() {
    const authStore = useAuthStore();
    const route = useRoute();

    //todo: get user role
    const role = computed(
      () => authStore?.user?.usr_company?.cmp_role?.rl_name || 'FSP'
    );

    // you must pass the role to generateRoutes - make it reactive
    const routeObject = computed(() => generateRoutes(role.value));

    const drawer = ref(true);
    const rail = ref(false);

    // Computed property to track current path for active state
    const currentPath = computed(() => route.path);

    function toggleMini() {
      rail.value = !rail.value;
    }

    function closeAppBar() {
      // Optional: Add logic to close appbar on mobile
    }

    return {
      authStore,
      routeObject,
      drawer,
      rail,
      toggleMini,
      closeAppBar,
      role,
      currentPath,
    };
  },
};
</script>

<style>
.appBar {
  color: white !important;
  width: 1300px;
  position: relative;
  display: flex;
  flex-direction: column;
  border-top-right-radius: 40px;
  border-bottom-right-radius: 40px;
  background: linear-gradient(
    20deg,
    rgba(255, 193, 5, 0.4) 0%,
    rgba(38, 168, 130, 1) 60%
  ) !important;
}

.app-logo-container {
  position: absolute;
  bottom: 20px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 26px;
}

.app-logo {
  max-width: 200px;
  height: auto;
}
</style>
