<template>
  <BaseTableMain
    :headers="headers"
    :items="assets"
    :loading="assetStore.loading"
    :group-by="groupBy"
  >
    <template #item.ast_status="{ value }">
      <BaseDisplaysStatus :status="value" />
    </template>

    <template #item.actions="{ item }">
      <AssetPartsActionsAdmin
        v-if="authStore.isAdmin"
        @edit="editAsset(item)"
        :value="item?.ast_status"
        @delete="onDelete(item)"
        @evaluate="onEvaluate(item)"
      />
      <AssetPartsActionsSo
        :value="item?.ast_status"
        v-else-if="authStore.isDSO"
        @evaluate="onEvaluate(item)"
      />
      <AssetPartsActionsFsp
        v-else-if="authStore.isFSP"
        @edit="editAsset(item)"
        @delete="onDelete(item)"
      />
    </template>

    <template #item.ast_date_created="{ value }">
      <BaseDisplaysDateTime :value="value" />
    </template>

    <template #item.ast_date_updated="{ value }">
      <BaseDisplaysDateTime :value="value" />
    </template>

    <template #item.ast_node="{ value }">
      <v-btn variant="text">
        {{ value?.nd_unique_identifier ?? '' }}
      </v-btn>
    </template>

    <template #item.tests="{ item }">
      <AssetPartsTestStatuses :item="item" />
    </template>

    <template #item.ast_company="{ value }">
      <v-btn variant="text">
        {{ value?.cmp_name }}
      </v-btn>
    </template>

    <template #item.ast_capacity="{ value }"> {{ value }} MW </template>

    <template #item.ast_portfolio.prtf_name="{ item }">
      <div
        class="d-flex ga-2 justify-center"
        v-if="item?.ast_portfolio?.prtf_name"
      >
        <span>{{ item?.ast_portfolio?.prtf_name }}</span>
        <v-btn
          v-bind="props"
          size="x-small"
          rounded="full"
          variant="icon"
          color="error"
          @click="
            unassignAssetFromPorfolio(item.ast_id, item.ast_portfolio.prtf_id)
          "
          ><v-icon>mdi-close</v-icon></v-btn
        >
      </div>
      <v-menu v-else>
        <template v-slot:activator="{ props }">
          <v-btn
            :disabled="item.ast_status != 'ACTIVE'"
            v-bind="props"
            size="small"
            variant="text"
            ><v-icon>mdi-plus</v-icon></v-btn
          >
        </template>
        <v-list>
          <v-list-item
            v-for="(portfolio, index) in porfolios(item)"
            :key="index"
            :value="index"
            @click="assignAssetToPorfolio(item.ast_id, portfolio.prtf_id)"
          >
            <v-list-item-title class="custom_font_m_n text-primary">{{
              portfolio.prtf_name
            }}</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </template>
  </BaseTableMain>
</template>

<script setup>
//todo: Component must be fuinctional on what to render
import { useAuthStore } from '~/store';
import { useAssetStore } from '~/store/asset';

const assetStore = useAssetStore();
const authStore = useAuthStore();

const assets = computed(() => assetStore.getfilteredAssets);
const porfolios = computed(
  (asset) => (asset) =>
    assetStore.portfolios.filter((p) => {
      if (asset?.ast_company?.cmp_id) {
        // In this case we have ast_company.cmp_id
        // this mean is admin
        if (
          p.prtf_node.nd_id == asset?.ast_node?.nd_id &&
          p.prtf_company.cmp_id == asset?.ast_company?.cmp_id
        ) {
          return true;
        }
      } else {
        // in this case it is FSP and we don't have ast_company.cmp_id
        if (p.prtf_node.nd_id == asset?.ast_node?.nd_id) {
          return true;
        }
      }
      return false;
    })
);

const headers = [
  { title: 'ID', value: 'ast_id', sortable: true, align: 'start', width: 80 },
  { title: 'Status', value: 'ast_status', sortable: true, align: 'center' },
  {
    title: 'Metering Point Id',
    value: 'ast_metering_point_id',
    sortable: true,
  },

  { title: 'Node', value: 'ast_node', align: 'center', sortable: true },

  { title: 'Type', value: 'ast_type', sortable: true, align: 'center' },
  { title: 'Capacity', value: 'ast_capacity', sortable: true, align: 'center' },

  {
    title: 'Tests',
    value: 'tests',
    align: 'center',
  },
  {
    title: 'Actions',
    value: 'actions',
    sortable: false,
    width: '140',
    align: 'center',
  },
];

if (authStore.isFSP) {
  headers.splice(1, 0, {
    title: 'Name',
    value: 'ast_name',
    sortable: true,
    align: 'center',
  });

  headers.splice(5, 0, {
    title: 'Portfolio',
    value: 'ast_portfolio.prtf_name',
    align: 'center',
    sortable: true,
  });
}

if (authStore.isAdmin) {
  headers.splice(2, 0, {
    title: 'Company',
    value: 'ast_company',
    sortable: true,
    align: 'center',
  });

  headers.splice(5, 0, {
    title: 'Portfolio',
    value: 'ast_portfolio.prtf_name',
    align: 'center',
    sortable: true,
  });
}

function editAsset(item) {
  assetStore.modal = {
    type: 'edit',
    status: true,
    loading: false,
    item: { ...item },
  };
}

function onDelete(item) {
  assetStore.modal = {
    type: 'delete',
    status: true,
    loading: false,
    item,
  };
}

function onEvaluate(item) {
  assetStore.modal = {
    type: 'evaluate',
    status: true,
    loading: false,
    item,
  };
}

function assignAssetToPorfolio(ast_id, ptrf_id) {
  assetStore.assignPortfolioToAsset(ast_id, ptrf_id);
}

function unassignAssetFromPorfolio(ast_id, ptrf_id) {
  assetStore.unassignPortfolioToAsset(ast_id, ptrf_id);
}

onMounted(() => {
  if (authStore.isFSP) {
    //list only this company assets
    const companyId = authStore.user.usr_company.cmp_id;
    assetStore.listCompanyAssets(companyId);
  } else {
    // if SO | MO list all assets //
    assetStore.list();
  }
});
</script>
