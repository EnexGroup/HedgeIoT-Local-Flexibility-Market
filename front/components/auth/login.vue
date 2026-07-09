<template>
  <div class="login-container">
    <div class="text-center text-primary custom__font_h1_sb">LOGIN</div>
    <div class="login-form">
      <BaseFormMain
        :fields="fields"
        :values="authStore.form.user"
        ref="loginRef"
      >
        <template #controls>
          <div class="p-0d-flex flex-column w-100">
            <div class="w-100 px-5 d-flex justify-center">
              <v-btn
                class="w-100"
                color="primary"
                @click="login"
                style="background: linear-gradient(to right, #26a882, #ffc105)"
                >Login</v-btn
              >
            </div>

            <div class="w-100 text-center mt-5">
              <span>Don't have an account?</span>
              <span
                class="mx-2 text-primary"
                @click="router.push('/signup')"
                style="cursor: pointer"
                >Sign Up</span
              >
            </div>
          </div>
        </template>
      </BaseFormMain>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '~/store';

const router = useRouter();
const authStore = useAuthStore();

const loginRef = ref();

const fields = {
  usr_email: {
    component: 'baseInput',
    rules: ['isEmail'],
    options: {
      label: 'Email',
      clearable: true,
      type: 'email',
    },
  },
  password: {
    component: 'basePassword',
    rules: ['isPassword'],
    options: {
      label: 'Password',
    },
  },
};

async function login() {
  const { valid } = await loginRef.value.validate();
  if (valid) {
    authStore.login();
  }
}
</script>

<style scoped>
.login-container {
  width: 100%;
  padding: 100px;
  /* border: 1px solid red; */
  /* margin: 0 auto; */
}

.login-form {
  padding: 20px;
}

.text-center {
  text-align: center;
}
</style>
