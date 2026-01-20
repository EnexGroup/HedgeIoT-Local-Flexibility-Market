<template>
  <div>
    <BaseFormMain
      v-if="!assetStore.modal.loading"
      :loading="assetStore.modal.loading"
      :fields="fields"
      :values="assetStore.modal.item"
      :key="key"
      ref="formRef"
    >
    </BaseFormMain>
  </div>
</template>

<script setup>
import { useAssetStore, useAuthStore, useCompanyStore } from '~/store';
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

const key = ref(1);
const formRef = ref();

const assets = computed(() =>
  assetStore.assets.filter((asset) => {
    if (asset.ast_portfolio !== null || asset.ast_status !== 'ACTIVE') {
      return false;
    }

    if (!assetStore.modal.item?.node) {
      return true;
    }

    if (
      asset.ast_node.nd_id === assetStore.modal.item?.node &&
      asset.ast_company.cmp_id === assetStore.modal.item?.company
    ) {
      return true;
    }
    return false;
  })
);

watch(
  () => assetStore.modal.item.node,
  () => {
    key.value = key.value + 1;
    assetStore.modal.item.assets = [];
    formRef.value.fields.assets.options.items = assets.value;
  },
  { deep: true }
);

watch(
  () => assetStore.modal.item.company,
  () => {
    key.value = key.value + 1;
    assetStore.modal.item.assets = [];
    formRef.value.fields.assets.options.items = assets.value;
  },
  { deep: true }
);

const fields = reactive({
  prtf_name: {
    component: 'baseInput',

    options: {
      label: 'Portfolio Name (Optional)',
      clearable: true,
      hint: 'Name of the portfolio',
    },
  },
  node: {
    component: 'baseSelect',
    rules: ['isRequired'],

    options: {
      label: 'Node',
      items: nodes.value,
      'item-title': 'nd_name',
      'item-value': 'nd_id',
    },
  },
  assets: {
    component: 'baseSelect',
    options: {
      label: 'Assets',
      items: assets.value,
      'item-title': 'ast_name',
      'item-value': 'ast_id',
      multiple: true,
    },
  },
});

if (authStore.isAdmin) {
  fields.company = {
    component: 'baseSelect',
    rules: ['isRequired'],
    options: {
      label: 'Company',
      items: companies.value,
      'item-title': 'cmp_name',
      'item-value': 'cmp_id',
      multiple: false,
    },
  };
}

onBeforeMount(() => {
  assetStore.listNodes();
});
</script>
