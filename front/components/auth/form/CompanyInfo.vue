<template>
  <BaseFormMain
    :fields="companyFields"
    :cols="6"
    :values="authStore.form.company"
    ref="formRef"
  />
</template>

<script setup lang="ts">
import { useAuthStore } from '~/store';

const authStore = useAuthStore();
const formRef = ref();

const companyFields = {
  cmp_name: {
    component: 'baseInput',
    rules: ['isRequired'],
    options: {
      label: 'Company Name',
      outlined: true,
      clearable: true,
    },
  },
  cmp_phone: {
    component: 'baseInput',
    rules: ['isRequired'],
    options: {
      label: 'Phone Number',
      outlined: true,
      clearable: true,
    },
  },
  cmp_vat: {
    component: 'baseInput',
    rules: ['isRequired'],
    options: {
      label: 'VAT Number',
      outlined: true,
      clearable: true,
    },
  },
  cmp_address: {
    component: 'baseInput',
    rules: ['isRequired'],
    options: {
      label: 'Address',
      outlined: true,
      clearable: true,
    },
  },
  cmp_country: {
    component: 'baseSelect',
    rules: ['isRequired'],
    options: {
      label: 'Country',
      items: [{ title: 'Greece', value: 'GR' }],
    },
  },
  role: {
    component: 'baseSelect',
    rules: ['isRequired'],
    options: {
      label: 'Role',
      items: [
        { title: 'Market Operator', value: 'OPERATOR' },
        { title: 'Distribution System Operator', value: 'DSO' },
        { title: 'Transmission System Operator', value: 'TSO' },
        { title: 'Flexibility Service Provider', value: 'FSP' },
      ],
    },
  },
};

// Expose the validate method to parent components
function validate() {
  return formRef.value?.validate();
}

defineExpose({
  validate,
});
</script>
