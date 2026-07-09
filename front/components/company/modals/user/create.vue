<template>
  <BaseDialog :status="companyStore.userModal.status" title="Create New User">
    <template #body>
      <v-skeleton-loader v-if="companyStore.loading" />
      <BaseFormMain
        v-else
        :fields="fields"
        :values="companyStore.userModal.user"
        ref="formRef"
      />
    </template>

    <template #actions>
      <v-row class="px-5 border-t-2 py-5 ga-5">
        <v-spacer />
        <v-btn
          variant="text"
          color="error"
          @click="onClose"
          :loading="companyStore.loading"
        >
          Close
        </v-btn>
        <v-btn
          variant="flat"
          color="primary"
          @click="onSubmit"
          :loading="companyStore.loading"
        >
          Submit
        </v-btn>
      </v-row>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { useCompanyStore } from '/store';

const companyStore = useCompanyStore();
const formRef = ref();

const fields = {
  usr_name: {
    component: 'baseInput',
    rules: ['isRequired'],
    options: {
      label: 'Name',
      outlined: true,
      clearable: true,
    },
  },
  usr_email: {
    component: 'baseInput',
    rules: ['isEmail'],
    options: {
      label: 'Email',
      outlined: true,
      clearable: true,
    },
  },
  password: {
    component: 'basePassword',
    rules: ['isPassword'],
    options: {
      label: 'Password',
    },
  },
};

function onClose() {
  companyStore.userModal.status = false;
  Object.assign(companyStore.userModal.user, {
    usr_name: null,
    usr_email: null,
  });
}

async function onSubmit() {
  const { valid } = await formRef.value.validate();

  if (valid) {
    companyStore.addUser();
  }
  // onClose();
}
</script>
