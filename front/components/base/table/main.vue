<template>
  <v-data-table-virtual :class="containerName" :multi-sort="true">
    <template #loading>
      <v-skeleton-loader type="table-tbody" />
    </template>

    <template #top>
      <slot name="filters" />
      <slot name="top-actions" />
    </template>

    <template v-for="(_, name) in $slots" :key="name" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </v-data-table-virtual>
</template>

<script setup lang="ts">
defineProps({
  containerName: {
    type: String,
    default: 'baseTable',
  },
});
</script>

<style lang="scss">
$border-radius: 20px;
.baseTable {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  min-width: 180px;
  background: transparent;

  .v-table__wrapper {
    overflow-y: auto;
    flex: 1;
    min-height: 0;
  }

  thead {
    color: white;
    background: linear-gradient(
      240deg,
      rgba(255, 193, 5, 1) 0%,
      rgba(38, 168, 130, 1) 70%
    );

    .v-data-table__td:hover {
      color: white;
      font-weight: 600;
    }

    :first-child {
      border-top-left-radius: $border-radius;
      border-bottom-left-radius: $border-radius;
    }

    :last-child {
      border-top-right-radius: $border-radius;
      border-bottom-right-radius: $border-radius;
    }
  }

  tbody {
    color: rgba(38, 168, 130, 1);
  }

  td {
    border: none;
  }
  td:first-child {
    border-left-style: solid;
    border-top-left-radius: $border-radius;
    border-bottom-left-radius: $border-radius;
  }
  td:last-child {
    border-right-style: solid;
    border-bottom-right-radius: $border-radius;
    border-top-right-radius: $border-radius;
  }

  .v-data-table__tr {
    border: none;
  }
  .v-data-table__td {
    border-color: transparent !important;
  }
  .v-data-table__tr:hover {
    // background:red;
    background: linear-gradient(
      90deg,
      rgba(255, 193, 5, 0.07) 20%,
      rgba(38, 168, 130, 0.07) 70%
    );
  }

  .v-data-table-footer {
    color: rgba(38, 168, 130, 1);
    margin: 0 10px;
    border-top: 1px solid rgba(38, 168, 130, 0.3);

    flex-direction: row-reverse;
    justify-content: end;

    &__items-per-page {
      display: none;
    }

    &__info {
      min-width: 0px;
      margin: 0;
    }

    &__pagination {
      margin-inline-start: 0;
    }
  }

  .v-pagination__list {
    margin: 10px 0;
    border-right: 1px solid rgba(38, 168, 130, 0.2);
    border-left: 1px solid rgba(38, 168, 130, 0.2);
    padding: 0;
  }

  &__tableRow--highlight {
    background: linear-gradient(
      90deg,
      rgba(255, 193, 5, 0.2) 20%,
      rgba(38, 168, 130, 0.2) 70%
    );
  }
}

.discreteTable {
}
</style>
