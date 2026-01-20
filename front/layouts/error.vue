<template>
  <NuxtLayout name="center-content">
    <v-card class="w-50 h-80">
      <v-card-title
        class="text-center"
        style="background: #b00020; color: white"
        >ERROR</v-card-title
      >

      <v-card-subtitle class="flex h-10 text-center justify-center"
        >{{ error.statusCode }} -- {{ error.url }}</v-card-subtitle
      >

      <v-card-text
        class="h-40 text-center justify-center"
        style="color: #b00020"
        >{{ error.message }}</v-card-text
      >

      <v-card-actions class="flex items-center justify-center">
        <v-btn color="error" variant="flat" @click="$router.push('/dashboard')"
          >Back to Dashboard</v-btn
        >
      </v-card-actions>
    </v-card>
  </NuxtLayout>
</template>

<script setup lang="ts">
const props = defineProps({
  error: Object as any,
});

const handleError = () => clearError({ redirect: '/dashboard' });
</script>
