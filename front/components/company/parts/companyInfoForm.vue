<template>
  <div class="px-10">
    <v-row class="d-flex justify-end py-10">
      <v-btn
        variant="text"
        color="error"
        prepend-icon="mdi-trash-can"
        rounded="xl"
        @click="onDelete"
      >
        Delete Company
      </v-btn>
    </v-row>
    <v-row class="d-flex pt-10">
      <v-col
        v-for="({ title, value, notEditable }, id) in labels"
        :key="id"
        :cols="3"
        class="d-flex flex-column px-10 my-2"
      >
        <v-row>
          <span class="custom__font_xl_sb text-primary">
            {{ title }}
          </span>
        </v-row>

        <BaseDisplaysEditableValue
          :value="value.split('.').reduce((obj, key) => obj[key], company)"
          :notEditable="notEditable"
          :loading="companyStore.loading"
          @submit:edit="(v) => submitEdit(value, v)"
        />
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { useCompanyStore } from '~/store';

const companyStore = useCompanyStore();

const labels = [
  { title: 'Name', value: 'cmp_name' },
  { title: 'Address', value: 'cmp_address' },
  { title: 'Phone', value: 'cmp_phone' },
  { title: 'VAT', value: 'cmp_vat' },
  { title: 'Status', value: 'cmp_status', notEditable: true },
  { title: 'Role', value: 'cmp_role.rl_description', notEditable: true },
  // { title: 'Role', value: 'cmp_role'
];

function submitEdit(label: string, value: any) {
  let obj: any = {};
  obj[label] = value;
  companyStore.editCompanyValue(obj);
}
function onDelete() {
  companyStore.deleteCmpModal = true;
}

defineProps({
  company: {
    type: Object,
    default: () => [],
  },
});
</script>
