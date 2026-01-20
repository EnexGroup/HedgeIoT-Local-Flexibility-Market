<template>
  <BaseDialog title="Accept Asset" :status="assetStore.modal.status">
    <template #body>
      <span class="text-grey custom__font_s_r">
        Please select all the tests that this asset has already passed. In order
        to accept the asset, all tests must be passed.</span
      >
      <div class="mr-10 d-flex flex-column ga-0">
        <v-checkbox
          v-model="activation"
          label="This asset has passed the Activation Test"
          :class="findColor(activation)"
          :true-value="true"
          :false-value="false"
          :indeterminate="activation == null"
          false-icon="mdi-close-box-outline"
        />
        <v-checkbox
          v-model="telemetered"
          label="This asset has passed the Telemetered Test"
          :class="findColor(telemetered)"
          :true-value="true"
          :false-value="false"
          :indeterminate="telemetered == null"
          false-icon="mdi-close-box-outline"
        />
        <v-checkbox
          v-model="submetered"
          label="This asset has passed the Submetered Test"
          :class="findColor(submetered)"
          :true-value="true"
          :false-value="false"
          :indeterminate="submetered == null"
          false-icon="mdi-close-box-outline"
        />
        <v-checkbox
          v-model="test"
          label="This asset has passed the Submetered Test"
          :class="findColor(test)"
          :true-value="true"
          :false-value="false"
          :indeterminate="test == null"
          false-icon="mdi-close-box-outline"
        />
      </div>
    </template>

    <template #actions>
      <v-btn variant="text" color="error" @click="onClose">Close</v-btn>

      <v-spacer />
      <v-btn variant="outlined" color="error" @click="onReject"> Reject </v-btn>
      <v-btn
        variant="flat"
        color="primary"
        @click="onAccept"
        :disabled="!allTestedClicked"
      >
        Accept
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script setup>
import { useAssetStore } from '~/store';

const emits = defineEmits(['accept']);

const assetStore = useAssetStore();

const activation = ref(assetStore.modal.item.ast_activation_test);
const submetered = ref(assetStore.modal.item.ast_submetered);
const telemetered = ref(assetStore.modal.item.ast_telemetered);
const test = ref(assetStore.modal.item.ast_test);

const allTestedClicked = computed(
  () => activation.value && submetered.value && telemetered.value && test.value
);

function onAccept() {
  if (allTestedClicked.value) {
    assetStore.updateAssetStatus(
      {
        ...assetStore.modal.item,
        ast_activation_test: activation.value,
        ast_telemetered: telemetered.value,
        ast_submetered: submetered.value,
        ast_test: test.value,
      },
      { accept: true }
    );
  }
}

function onReject() {
  assetStore.updateAssetStatus(
    {
      ...assetStore.modal.item,
      ast_activation_test: activation.value,
      ast_telemetered: telemetered.value,
      ast_submetered: submetered.value,
      ast_test: test.value,
    },
    { reject: true }
  );
}

function onClose() {
  assetStore.modal.status = false;
  assetStore.modal.type = null;
}

const statusClass = {
  checked: [true],
  crossed: [false],
  warning: [null],
};

const findColor = computed(() => (i) => {
  for (const c in statusClass) {
    if (statusClass[c].includes(i)) {
      return c;
    }
  }
  return 'pink'; // or a default color if needed
});
</script>

<style lang="scss" scoped>
@import '~/assets/styles/variables.scss';

.checked {
  font-weight: 900px !important;
  color: #26a882 !important;
}

.crossed {
  color: #b00020 !important;
}

.warning {
  color: #fb8c00 !important;
}
</style>
