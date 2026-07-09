<template>
  <v-container class="h-100 w-100">
    <v-form
      ref="formRef"
      lazy-validation
      @submit.prevent
      :class="$options.name"
    >
      <v-row>
        <slot name="fields" :validate="validate">
          <v-col
            :cols="cols"
            v-for="(field, fieldName) in fields"
            :key="fieldName"
          >
            <component
              class="m-2"
              :is="field.component"
              :rules="getRuleFn(field.rules ?? [])"
              v-model="formValues[fieldName]"
              v-bind="field.options"
            />
          </v-col>
        </slot>
      </v-row>

      <v-row class="p-2">
        <slot name="controls" v-bind="{ validate, reset, values }" />
      </v-row>
    </v-form>
  </v-container>
</template>
s
<script lang="ts">
import { AllRulesType, getRule } from '@/composables/useRules';
import { PropType } from 'vue';
import * as allFields from './fields';

export default {
  layout: 'center-content',
  name: 'baseForm',
  components: {
    ...allFields,
  },
  setup(props) {
    //! complex reading pof function
    // Return all the rules
    const getRuleFn = computed(() => {
      return function (values: AllRulesType[]) {
        return values.map((value: AllRulesType) =>
          getRule(value, formValues.value)
        );
      };
    });

    // Reference to the form //
    let formRef = ref<any>(null); //change to ref<formRefType | null>

    const formValues = toRef(props, 'values');

    function validate() {
      // Checks if form is valid. Returns true if it's valid, else it returns false.
      return formRef?.value?.validate();
    }
    function reset() {
      // Resets all form field values to initial state
      formRef?.value?.reset();
    }

    function resetValidation() {
      formRef?.value?.resetValidation();
    }

    return {
      formRef,
      validate,
      reset,
      resetValidation,
      // handleInput,
      getRuleFn,
      formValues,
    };
  },
  props: {
    fields: {
      type: Object as PropType<any>, //todo: change to formFieldType
      required: true,
    },
    values: {
      type: Object as PropType<any>, //todo: change to formValuesType
    },
    cols: {
      type: Number as PropType<number>,
      default: 12,
    },
  },
};
</script>

<style lang="scss">
.baseForm {
  height: 100%;
}
</style>
