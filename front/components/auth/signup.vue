<template>
  <div class="signupForm">
    <div class="text-center text-primary custom__font_h1_sb">SIGN UP</div>

    <div class="signupForm__content">
      <v-stepper v-model="step" elevation="0">
        <v-stepper-header class="elevation-0 pt-5">
          <v-stepper-item
            title="Company"
            :value="1"
            :complete="step > 1"
            color="primary"
          />
          <v-stepper-item
            title="User"
            :value="2"
            :complete="step > 2"
            color="primary"
          />
          <v-stepper-item
            title="Documents"
            :value="3"
            :complete="step > 3"
            color="primary"
          />
          <v-stepper-item title="Review" :value="4" color="primary" />
        </v-stepper-header>

        <div>
          <v-divider :thickness="2" class="border-opacity-100" />
          <v-stepper-window v-model="step">
            <v-stepper-window-item :value="1">
              <AuthFormCompanyInfo ref="companyFormRef" />
            </v-stepper-window-item>
            <v-stepper-window-item :value="2">
              <AuthFormUserInfo ref="userFormRef" />
            </v-stepper-window-item>
            <v-stepper-window-item :value="3">
              <AuthFormDocuments ref="documentsFormRef" />
            </v-stepper-window-item>
            <v-stepper-window-item :value="4">
              <AuthReview />
            </v-stepper-window-item>
          </v-stepper-window>
        </div>
      </v-stepper>
    </div>

    <div class="signupForm__actions">
      <div class="w-100 text-center mb-4">
        <span>Already have an account?</span>
        <span
          class="mx-2 text-primary"
          @click="router.push('/')"
          style="cursor: pointer"
          >Login</span
        >
      </div>
      <div class="w-100 d-flex justify-end">
        <v-btn
          :disabled="step <= 1"
          @click="onPrev"
          variant="text"
          color="primary"
        >
          Back
        </v-btn>
        <v-btn v-if="step < 4" @click="onNext" variant="flat" color="primary">
          Next
        </v-btn>
        <v-btn
          v-else
          @click="onSubmit"
          variant="flat"
          color="primary"
          style="background: linear-gradient(to right, #26a882, #ffc105)"
        >
          Submit
        </v-btn>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '~/store';

const router = useRouter();
const step = ref(1);

const companyFormRef = ref();
const userFormRef = ref();
const documentsFormRef = ref();

const authStore = useAuthStore();

function onPrev() {
  if (step.value <= 1) return;
  step.value -= 1;
}

async function onNext() {
  if (step.value >= 4) return;

  // Validate the current step's form before proceeding
  let isValid = false;

  if (step.value === 1 && companyFormRef.value?.validate) {
    const result = await companyFormRef.value.validate();
    isValid = result?.valid ?? false;
  } else if (step.value === 2 && userFormRef.value?.validate) {
    const result = await userFormRef.value.validate();
    isValid = result?.valid ?? false;
  } else if (step.value === 3 && documentsFormRef.value?.validate) {
    const result = await documentsFormRef.value.validate();
    isValid = result?.valid ?? false;
  } else {
    isValid = true;
  }

  if (!isValid) return;
  step.value += 1;
}

function onSubmit() {
  authStore.register();
}
</script>

<style lang="scss">
@import '~/assets/styles/variables.scss';

.signupForm {
  width: 100%;
  &__content {
    margin: 0 !important;
    padding: 0 !important;
  }

  &__actions {
    padding: 16px 32px !important;
  }
}
</style>
