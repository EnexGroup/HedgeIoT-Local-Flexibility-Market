<template>
  <NuxtLayout name="center-content">
    <div class="flex flex-column m-10 p-10 items-center justify-center h-100">
      <div class="custom__font_xl_sb text-primary py-3">
        You have succefully created a user. You still need prequalification.
        Please contact the admins
      </div>
      <v-btn variant="tonal" color="primary" @click="backToLogin()"
        >Back to Login</v-btn
      >
    </div>
  </NuxtLayout>
</template>

<script>
import { useAuthStore } from '~/store';

export default {
  setup() {
    const authStore = useAuthStore();

    function backToLogin() {
      try {
        authStore.logout();
      } catch (error) {
        console.log('Error while logout');
      } finally {
        window.location.href = '/';
      }
    }
    return {
      authStore,
      backToLogin,
    };
  },
};
</script>
