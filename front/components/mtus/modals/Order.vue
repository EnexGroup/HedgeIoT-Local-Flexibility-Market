<template>
  <BaseDialog width="1000" :status="marketStore.orders.modal.status">
    <template #title>
      <div class="d-flex ga-4">
        <span>
          {{ marketStore.orders.modal.type == 'edit' ? 'Edit' : 'Add' }}
          Order
        </span>
      </div>
    </template>

    <template #body>
      <v-skeleton-loader
        v-if="marketStore.orders.modal.loading"
        type="text"
        class="my-5"
      />
      <div class="overflow-y-auto" v-else>
        <v-stepper v-model="tab" color="primary" elevation="0">
          <v-stepper-header class="elevation-0 py-2 mx-2">
            <v-stepper-item value="0" :complete="tab > 0" color="primary">
              Info
            </v-stepper-item>
            <v-stepper-item value="1" :complete="tab > 1" color="primary">
              Price
            </v-stepper-item>
            <v-stepper-item value="2" color="primary"> Preview </v-stepper-item>
          </v-stepper-header>
        </v-stepper>

        <v-divider :thickness="2" class="border-opacity-100" />
        <v-stepper-window v-model="tab">
          <v-stepper-window-item value="0">
            <BaseFormMain
              :fields="formFields"
              :values="marketStore.orders.modal.item"
              :cols="6"
              ref="formRef"
              :loading="marketStore.orders.modal.loading"
            >
            </BaseFormMain>
          </v-stepper-window-item>
          <v-stepper-window-item value="1">
            <MtusModalsPartsPriceQuantityPairs />
          </v-stepper-window-item>
          <v-stepper-window-item value="2">
            <MtusModalsPartsPreview :item="marketStore.orders.modal.item" />
          </v-stepper-window-item>
        </v-stepper-window>
        <v-divider :thickness="2" class="border-opacity-100" />
      </div>
    </template>

    <template #actions>
      <v-btn class="mr-2" variant="text" color="error" @click="onClose">
        Close</v-btn
      >
      <v-spacer />
      <v-btn
        class="mr-2"
        variant="text"
        color="error"
        @click="onBack"
        :disabled="tab == 0"
      >
        Back
      </v-btn>
      <v-btn
        class="mr-2"
        variant="flat"
        color="primary"
        @click="onNext"
        v-if="tab < 2"
      >
        Next
      </v-btn>

      <v-btn
        class="mr-2"
        variant="flat"
        color="primary"
        @click="submitOrder"
        v-else
      >
        Submit
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script setup>
import { TRole } from '~/types/auth';
import { OrderDirectionType, OrderProductType } from '~/types/timeframes';

import {
  useAuthStore,
  useCompanyStore,
  useMarketStore,
  useToastStore,
} from '~/store';

const marketStore = useMarketStore();
const toastStore = useToastStore();
const companyStore = useCompanyStore();

const tab = ref(0);
const key = ref(0);
const formRef = ref();

const companies = computed(() =>
  companyStore.companies.filter(
    (company) => company.cmp_role.rl_name !== TRole.OPERATOR
  )
);

async function onNext() {
  const { valid } = await formRef.value.validate();

  if (!valid) return;

  if (tab.value == 1) {
    if (!checkValidationOnPriceQuantityPairs()) return;
  }
  tab.value += 1;
}

function onBack() {
  tab.value -= 1;
}

function onClose() {
  marketStore.closeCreateOrEditModal();
}

function checkValidationOnPriceQuantityPairs() {
  // Destructure price quantity pairs and direction from the modal item
  const { ord_price_quantity_pairs: pairs, ord_direction: direction } =
    marketStore.orders.modal.item;

  // Check if any quantity is zero
  if (pairs.some((pair) => pair.quantity === 0)) {
    // Show error toast if any quantity is zero
    toastStore.set_toast({
      type: 'error',
      message: 'Quantities cannot be zero',
    });
    return false;
  }

  // Check if prices are in the correct order based on the direction
  const isPriceOrderValid =
    direction === OrderDirectionType.BUY
      ? pairs.every((pair, i, arr) => i === 0 || pair.price <= arr[i - 1].price) // Prices must be in descending order for buy direction
      : pairs.every(
          (pair, i, arr) => i === 0 || pair.price >= arr[i - 1].price
        ); // Prices must be in ascending order for sell direction

  // Show error toast if prices are not in the correct order
  if (!isPriceOrderValid) {
    const message =
      direction === OrderDirectionType.BUY
        ? 'Prices must be in descending order for buy direction'
        : 'Prices must be in ascending order for sell direction';
    toastStore.set_toast({ type: 'error', message });
    return false;
  }

  // Return true if all validations pass
  return true;
}

const nodes = computed(() => {
  const nodes = marketStore.orders.modal.nodes;
  return nodes;
});

const portfolios = computed(() => {
  if (authStore.isSystemOperator) {
    return [];
  }
  return marketStore.orders.modal.portfolios;
});

// ---- Watch NODE Selection ---- //
watch(
  () => marketStore.orders.modal.item.ord_fk_nd_id,
  (val) => {
    marketStore.orders.modal.loading = true;
    // here the node changes theese means we want to give as option

    if (!val) {
      formRef.value.fields.ord_fk_prtf_id.options.items =
        marketStore.orders.modal.portfolios;
      marketStore.orders.modal.loading = false;

      return;
    }

    if (authStore.isSystemOperator) {
      marketStore.orders.modal.loading = false;

      return;
    }

    //Change the potential protfolios opitions
    //! Keep only those exist on asset
    const protfolioAvaliable = marketStore.orders.modal.portfolios.filter(
      (p) => p.prtf_node.nd_id == val
    );

    formRef.value.fields.ord_fk_prtf_id.options.items = protfolioAvaliable;

    //! Also remove the portfolios from that already in the item

    if (marketStore.orders.modal.item.ord_fk_prtf_id) {
      const selectedPorfolio = marketStore.orders.modal.portfolios.find(
        (p) => p.prtf_id == marketStore.orders.modal.item.ord_fk_prtf_id
      );

      if (selectedPorfolio.prtf_node.nd_id != val) {
        marketStore.orders.modal.item.ord_fk_prtf_id = null;
      }
    }
    marketStore.orders.modal.loading = false;
  }
);

const authStore = useAuthStore();

const formFields = {
  ord_name: {
    component: 'baseInput',
    rules: ['isRequired'],
    options: {
      label: 'Name',
      clearable: true,
      type: 'text',
    },
  },
  ord_direction: {
    component: 'baseSelect',
    rules: ['isRequired'],
    options: {
      label: 'Direction',
      clearable: true,
      items: Object.values(OrderDirectionType),
    },
  },
  ...(!authStore.isAdmin
    ? {}
    : {
        ord_fk_cmp_id: {
          component: 'baseSelect',
          rules: ['isRequired'],
          options: {
            label: 'Company',
            clearable: true,
            itemTitle: 'cmp_name',
            itemValue: 'cmp_id',
            items: companies.value,
          },
        },
      }),

  ...(authStore.isSystemOperator
    ? {}
    : {
        ord_fk_prtf_id: {
          component: 'baseSelect',
          rules: authStore.isAdmin ? [] : ['isRequired'],
          options: {
            label: 'Portfolio',
            clearable: true,
            itemTitle: 'prtf_name',
            itemValue: 'prtf_id',
            items: portfolios.value,
          },
        },
      }),
  ord_fk_nd_id: {
    component: 'baseSelect',
    rules: ['isRequired'],
    options: {
      label: 'Node',
      clearable: true,
      itemTitle: 'nd_name',
      itemValue: 'nd_id',
      items: nodes.value,
    },
  },

  ord_product_type: {
    component: 'baseSelect',
    rules: ['isRequired'],
    options: {
      label: 'Product Type',
      clearable: true,
      items: Object.values(OrderProductType),
    },
  },
};

function submitOrder() {
  //todo: fix the submit order
  // must not only create but edit order to
  if (marketStore.orders.modal.type == 'create') {
    marketStore.submitOrder();
  } else {
    marketStore.editOrder();
  }
}

watch(
  () => marketStore.orders.modal.item?.ord_direction,
  () => {
    marketStore.orders.modal.item.ord_price_quantity_pairs = [
      {
        price: 0, //todo: add the minimum price
        quantity: 0,
      },
    ];
  },
  { deep: true }
);

onBeforeMount(() => {
  marketStore.orders.modal.loading = false;
  key.value += 1;
});
</script>
