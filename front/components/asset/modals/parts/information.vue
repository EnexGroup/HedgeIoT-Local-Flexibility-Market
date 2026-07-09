<template>
  <BaseFormMain
    v-if="!assetStore.modal.loading"
    :loading="assetStore.modal.loading"
    :fields="fields"
    :values="assetStore.modal.item"
    :cols="6"
  >
  </BaseFormMain>
</template>

<script setup>
import { useAssetStore, useAuthStore, useCompanyStore } from '~/store';
import { TAssetTypes } from '~/types/assets';
import { TRole } from '~/types/auth';

const assetStore = useAssetStore();
const companyStore = useCompanyStore();
const authStore = useAuthStore();

const nodes = computed(() => assetStore.nodes);

const companies = computed(() =>
  companyStore.companies.filter(
    (company) => company.cmp_role.rl_name === TRole.FSP
  )
);

let fields = {
  ast_metering_point_id: {
    component: 'baseInput',
    rules: ['isRequired'],

    options: {
      label: 'Metering Point ID',
      clearable: true,
      hint: 'Unique id of metering point',
    },
  },
  ast_name: {
    component: 'baseInput',
    options: {
      label: 'Name (Optional)',
      clearable: true,
    },
  },

  ast_type: {
    component: 'baseSelect',
    rules: ['isRequired'],

    options: {
      label: 'Type',
      items: Object.values(TAssetTypes),
    },
  },
  ast_capacity: {
    component: 'baseInput',
    rules: ['isRequired'],

    options: {
      label: 'Capacity',
      type: 'number',
    },
  },

  nd_id: {
    component: 'baseSelect',
    rules: ['isRequired'],
    //todo: change that
    options: {
      label: 'Node',
      items: nodes.value,
      'item-title': 'nd_name',
      'item-value': 'nd_id',
    },
  },
};

if (!assetStore.modal.type.includes('edit')) {
  if (authStore.isAdmin) {
    fields = {
      ast_metering_point_id: fields.ast_metering_point_id,
      ast_name: fields.ast_name,
      company: {
        component: 'baseSelect',
        rules: ['isRequired'],
        options: {
          label: 'Company',
          items: companies.value,
          'item-title': 'cmp_name',
          'item-value': 'cmp_id',
          multiple: false,
        },
      },
      ast_type: fields.ast_type,

      ast_capacity: fields.ast_capacity,
      nd_id: fields.nd_id,
    };
  } else {
    fields = {
      ast_metering_point_id: fields.ast_metering_point_id,
      ast_name: fields.ast_name,

      ast_type: fields.ast_type,

      ast_capacity: fields.ast_capacity,
      nd_id: fields.nd_id,
    };
  }
}

onBeforeMount(() => {
  assetStore.listNodes();
});
</script>
