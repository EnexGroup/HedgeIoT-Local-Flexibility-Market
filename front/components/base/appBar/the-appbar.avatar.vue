<template>
  <v-list class="py-5">
    <v-list-item :subtitle="authStore.user?.usr_email">
      <template #prepend>
        <v-avatar size="x-large" class="p-2" color="white">
          <span style="color: rgba(38, 168, 130, 1); font-weight: 900">
            {{ name.charAt(0).toUpperCase() }}
          </span>
        </v-avatar>
      </template>

      <template #title>
        <div class="h-10 flex flex-row space-x-1 items-center">
          <span>{{ name }}</span>
          <v-icon
            variant="text"
            icon="mdi-logout"
            size="x-small"
            @click="authStore.logout"
          ></v-icon>
          <v-spacer />
          <v-btn
            variant="text"
            icon="mdi-cog"
            size="x-small"
            @click="() => $router.push('/settings')"
          ></v-btn>
        </div>
      </template>
    </v-list-item>
  </v-list>
</template>

<script lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '~/store';

export default {
  name: 'appBarAvatar',
  setup() {
    const authStore = useAuthStore();

    const name = computed(() => authStore.user?.usr_name ?? '');

    return {
      authStore,
      name,
    };
  },
};
</script>

<style></style>
