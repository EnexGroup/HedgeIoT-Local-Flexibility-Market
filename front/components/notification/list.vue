<template>
  <v-list class="rounded-xl" style="width: 700px">
    <v-list-title>
      <div
        class="d-flex w-100 justify-center py-2 custom__font_l_sb text-primary"
      >
        Notifications
      </div>
      <v-divider class="py-1" color="primary" thickness="2" />
    </v-list-title>

    <div style="max-height: 400px; overflow-y: auto">
      <v-list-item
        v-for="(item, index) in filteredNotifications"
        :key="index"
        :value="index"
        @mouseenter.once="readNotification(item)"
      >
        <div class="w-100 d-inline-flex ga-5 align-center">
          <div class="w-10">
            <v-icon
              v-if="item.ntf_status === TNotificationStatus.UNREAD"
              color="orange"
            >
              mdi-circle-medium
            </v-icon>
            <v-icon v-else color="primary"></v-icon>
          </div>

          <div class="d-flex w-100 flex-column">
            <span class="custom__font_m_n"> {{ item?.ntf_message }}</span>
            <div class="d-flex justify-between custom__font_xs_r text-grey">
              <span
                :class="
                  item.ntf_type === TNotificationType.ACTION
                    ? 'text-primary'
                    : item.ntf_type === TNotificationType.SYSTEM
                    ? 'text-secondary'
                    : ''
                "
              >
                {{ item.ntf_type }}
              </span>
              <BaseDisplaysDateTime :value="item?.ntf_date_created" />
            </div>
          </div>
          <v-btn
            color="error"
            variant="text"
            @click="deleteNotification(item.ntf_id)"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </v-list-item>
    </div>
    <div
      class="d-flex justify-center align-center w-100 h-20"
      v-if="filteredNotifications.length == 0"
    >
      <span class="custom__font_l_n text-primary">
        There are no Notification
      </span>
    </div>
    <v-divider class="py-1" color="primary" thickness="2" />
    <div class="d-flex justify-around align-center py-1 px-2">
      <v-btn
        :variant="showActionsOnly ? 'flat' : 'text'"
        :disabled="
          filteredNotifications.length === 0 ||
          !filteredNotifications.some(
            (n) => n.ntf_type === TNotificationType.ACTION
          )
        "
        color="primary"
        size="x-small"
        @click="showActionsOnly = !showActionsOnly"
      >
        Show Actions Only
      </v-btn>
      <v-btn
        variant="text"
        color="error"
        @click="deleteAllUsersNotification()"
        size="x-small"
        prepend-icon="mdi-delete"
        :disabled="filteredNotifications.length == 0"
        >Clear All</v-btn
      >
    </div>
  </v-list>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useAuthStore, useNotificationStore } from '~/store';
import { TNotificationStatus, TNotificationType } from '~/types/notification';

const emits = defineEmits(['menu-closed']);

const notficationStore = useNotificationStore();
const authStore = useAuthStore();

// Filter state
const showActionsOnly = ref(false);

// Watch for external reset (when menu closes)
const resetFilter = () => {
  showActionsOnly.value = false;
};

// Expose the reset function
defineExpose({
  resetFilter,
});

// Computed property to filter notifications
const filteredNotifications = computed(() => {
  if (showActionsOnly.value) {
    return notficationStore.notifications.filter(
      (notification) => notification.ntf_type === TNotificationType.ACTION
    );
  }
  return notficationStore.notifications;
});

function readNotification(notification) {
  if (notification.ntf_status === TNotificationStatus.UNREAD) {
    notficationStore.readNotification(notification.ntf_id);
  }
}

function deleteNotification(ntf_id) {
  notficationStore.deleteNotification(ntf_id);
}

function deleteAllUsersNotification() {
  console.log('User: ', authStore.user.usr_id);
  notficationStore.deleteUsersNotifications(authStore.user.usr_id);
}
</script>
