<template>
  <BaseContainer class="px-2" color="#F2F2F2">
    <template #top>
      <div
        style="display: flex; justify-content: space-between; width: 100%"
      ></div>
    </template>

    <ResultsAdmin v-if="authStore.isAdmin" />
    <ResultsUser v-else />
  </BaseContainer>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from '../../store/auth';
import { useSettlementStore } from '../../store/settlement';

const authStore = useAuthStore();
const settlementStore = useSettlementStore();

onMounted(() => {
  if (authStore.isAdmin) {
    //! here call action to get all companies settlements
    settlementStore.loadAllCompaniesSettlementResults();
    return;
  } else {
    const companyId = authStore.user?.usr_company?.cmp_id;

    if (companyId) {
      settlementStore.loadCompanysSettlementResults(companyId);
    }
  }
});
</script>
