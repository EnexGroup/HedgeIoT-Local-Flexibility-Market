<template>
  <BaseFormMain
    :fields="fields"
    :cols="6"
    :values="authStore.form.documents"
    ref="formRef"
  />
</template>

<script setup>
import { useAuthStore } from '~/store';

const authStore = useAuthStore();
const formRef = ref();

const fields = {
  document1: {
    component: 'baseFile',
    options: {
      label: 'Document 1',
      multiple: false,
      counter: false,
      outlined: true,
      clearable: true,
    },
  },
  document2: {
    component: 'baseFile',
    options: {
      label: 'Document 2',
      multiple: false,
      counter: false,
      outlined: true,
      clearable: true,
    },
  },
  document3: {
    component: 'baseFile',
    options: {
      label: 'Document 3',
      multiple: false,
      counter: false,
      outlined: true,
      clearable: true,
    },
  },
  document4: {
    component: 'baseFile',
    options: {
      label: 'Document 4',
      multiple: false,
      counter: false,
      outlined: true,
      clearable: true,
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
