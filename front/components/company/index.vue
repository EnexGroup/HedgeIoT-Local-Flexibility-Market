<template>
  <BaseContainer title="Companies Registry" color="white" class="py-5 px-8">
    <BaseTableMain
      :headers="headers"
      :items="companyStore.getCompanies"
      :loading="companyStore.loading"
      :no-data-text="noDataText"
      :row-props="selectedClassMethod"
      @click:row="(_, { item }) => clickRow(item)"
    >
      <template #top>
        <div class="d-inline-flex rounded-xl pt-5 pb-0">
          <v-col cols="2" lg="2" md="3" sm="6">
            <v-select
              class="self-end"
              v-model="companyStore.filters.role"
              :items="['OPERATOR', 'DSO', 'TSO', 'FSP']"
              label="Role"
              clearable
              rounded="xl"
              density="compact"
              variant="outlined"
              placeholder="Role"
              prepend-inner-icon="mdi-account"
              tile
            ></v-select>
          </v-col>
          <v-col cols="2" lg="2" md="3" sm="6">
            <v-text-field
              v-model="companyStore.filters.search"
              label="Search"
              clearable
              variant="outlined"
              density="compact"
              rounded="xl"
              size="x-small"
              placeholder="Search"
              prepend-inner-icon="mdi-magnify"
            ></v-text-field>
          </v-col>
        </div>
      </template>

      <template #item.actions="{ item }">
        <div class="d-inline-flex ga-10 justify-start w-100">
          <v-btn
            color="primary"
            variant="text"
            icon="mdi-eye"
            class="my-2"
            @click="onEdit(item)"
            :loading="companyStore.loading"
          />
          <div
            class="my-2 d-inline-flex border-secondary px-2"
            v-if="item.cmp_status == 'PENDING'"
            style="
              border-radius: 10px;
              border-left: 2px solid;
              border-right: 2px solid;
            "
          >
            <v-btn
              variant="text"
              color="primary"
              @click="acceptCompany(item)"
              icon="mdi-check"
              :loading="companyStore.loading"
            />
            <v-btn
              variant="text"
              color="error"
              @click="rejectCompany(item)"
              :loading="companyStore.loading"
              icon="mdi-close"
            />
          </div>
        </div>
      </template>

      <template #item.cmp_status="{ value }">
        <BaseDisplaysStatus :status="value" />
      </template>

      <template #item.cmp_role="{ value }">
        <BaseDisplaysRolesBadge :role="value" />
      </template>
    </BaseTableMain>
  </BaseContainer>
</template>

<script setup lang="ts">
import { ref, Ref } from 'vue';
import { useCompanyStore } from '~/store';
import { Company } from '~/types/auth';

const companyStore = useCompanyStore();
const router = useRouter();

// this is selected only for the purpose of highlighting the selected row
const selectedCompany: Ref<Company | null> = ref(null);

function selectedClassMethod(item: any) {
  if (selectedCompany.value) {
    if (selectedCompany.value.cmp_id === item.item.cmp_id) {
      return { class: 'baseTable__tableRow--highlight' };
    }
  }
  return { class: '' };
}

const noDataText = computed(() => {
  if (companyStore.filters.search || companyStore.filters.role) {
    return 'No companies found with the selected filters';
  }
  return 'No companies found';
});

function clickRow(item: any) {
  selectedCompany.value = item;
}

function onEdit(item: Company) {
  selectedCompany.value = item;

  companyStore.selectedCompany = item;
  router.push(`/company/${item.cmp_id.toString()}`);
}

function acceptCompany(item: Company) {
  companyStore.changeCompanyStatus(item.cmp_id, { accept: true });
}

function rejectCompany(item: Company) {
  companyStore.changeCompanyStatus(item.cmp_id, { reject: true });
}

const headers = [
  { title: 'ID', value: 'cmp_id' },

  { title: 'Name', value: 'cmp_name' },
  { title: 'Status', value: 'cmp_status' },
  { title: 'Address', value: 'cmp_address' },
  { title: 'Phone', value: 'cmp_phone' },
  { title: 'Role', value: 'cmp_role' },
  { value: 'actions', sortable: false, width: '240', align: 'center' },
];

onMounted(() => {
  companyStore.list();
});
</script>

<style scoped></style>
