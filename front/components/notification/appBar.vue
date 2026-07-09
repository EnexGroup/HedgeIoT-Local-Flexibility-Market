<template>
  <div>
    <v-badge
      :model-value="
        notficationStore.notifications.filter(
          (item) => item.ntf_status == TNotificationStatus.UNREAD
        ).length > 0
      "
      location="top right"
      color="secondary"
      :content="
        notficationStore.notifications.filter(
          (item) => item.ntf_status == TNotificationStatus.UNREAD
        ).length
      "
      text-color="white"
    >
      <v-icon
        class="notificationActivator"
        color="primary"
        id="notification-activator"
        >mdi-bell</v-icon
      >
    </v-badge>

    <v-menu
      v-model="menuOpen"
      location="end"
      activator="#notification-activator"
      :close-on-content-click="false"
    >
      <NotificationList ref="notificationListRef" />
    </v-menu>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useAuthStore, useNotificationStore } from '~/store';
import { TNotificationStatus } from '~/types/notification';

const authStore = useAuthStore();
const notficationStore = useNotificationStore();
const menuOpen = ref(false);

// Reference to the NotificationList component
const notificationListRef = ref(null);

function handleMenuClosed() {
  // Reset the filter in the NotificationList component
  if (notificationListRef.value) {
    notificationListRef.value.resetFilter();
  }
}

// Watch menu state to detect when it closes
watch(menuOpen, (newValue, oldValue) => {
  if (oldValue === true && newValue === false) {
    // Menu just closed, reset filter
    handleMenuClosed();
  }
});

onBeforeMount(() => {
  const usr_id = authStore.user.usr_id;

  notficationStore.loadUsersNotification(usr_id);
});

let intervalId;

onMounted(() => {
  intervalId = setInterval(() => {
    const usr_id = authStore.user.usr_id;
    notficationStore.loadUsersNotification(usr_id);
  }, 60000);
});

onBeforeUnmount(() => {
  clearInterval(intervalId);
});
</script>

<style lang="scss">
.notificationActivator:hover {
  cursor: pointer;
}
</style>
