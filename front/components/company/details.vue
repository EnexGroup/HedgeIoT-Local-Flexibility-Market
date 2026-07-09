<template>
  <BaseContainer>
    <template #top>
      <v-skeleton-loader v-if="loadOnRender" type="sentences" class="my-4" />
      <div
        v-else
        class="d-flex flex-row justify-space-between items-center p-4"
      >
        <div>
          <span class="custom__font_h1_sb text-primary"
            >Company "{{ companyStore.selectedCompany?.cmp_name ?? '' }}"</span
          >
        </div>

        <div class="justify-self-end">
          <v-btn variant="text" color="primary" @click="onBack"
            ><v-icon>mdi-arrow-left</v-icon>Back</v-btn
          >
        </div>
      </div>
    </template>
    <v-skeleton-loader v-if="loadOnRender" />
    <div class="d-flex flex-column h-100" v-else>
      <CompanyPartsCompanyInfoForm
        class="h-50 w-100"
        :company="companyStore.selectedCompany"
      />
      <CompanyPartsUsersTable
        class="h-50"
        :users="companyStore.selectedCompany?.users ?? []"
      />
    </div>
    <CompanyModalsUserEdit
      v-if="
        companyStore.userModal.status && companyStore.userModal.type == 'edit'
      "
    />
    <CompanyModalsUserDelete
      v-if="
        companyStore.userModal.status && companyStore.userModal.type == 'delete'
      "
    />
    <CompanyModalsUserCreate
      v-if="
        companyStore.userModal.status && companyStore.userModal.type == 'create'
      "
    />
    <CompanyModalsDelete v-if="companyStore.deleteCmpModal" />
  </BaseContainer>
</template>

<script setup>
import { useCompanyStore } from '~/store';

const companyStore = useCompanyStore();
const router = useRouter();
function onBack() {
  router.push('/company');
}

const props = defineProps({
  companyId: {
    type: Number,
    required: true,
  },
});

const loadOnRender = ref(true);

onMounted(async () => {
  await companyStore
    .getCompanyInfo(props.companyId)
    .then(() => (loadOnRender.value = false));
});
</script>
