<template>
  <BaseFormMain
    :fields="userFields"
    :values="authStore.form.user"
    :cols="6"
    ref="formRef"
  />
</template>

<script setup lang="ts">
import { useAuthStore } from '~/store';

const authStore = useAuthStore();
const formRef = ref();

const userFields = {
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
  confirmPassword: {
    component: 'basePassword',
    rules: ['isPassword', 'isPasswordMatch'],
    options: {
      label: 'Confirm Password',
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
