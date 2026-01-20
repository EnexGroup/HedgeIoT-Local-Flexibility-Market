<template>
  <div class="layoutCenterContent">
    <div class="layoutCenterContent__left">
      <img
        class="layoutCenterContent__logo"
        src="@/public/logo.png"
        alt="Logo"
      />

      <div class="layoutCenterContent__main">
        <slot class="layoutCenterContent__main" />
      </div>
    </div>
    <div class="layoutCenterContent__right">
      <the-toast />
    </div>
  </div>
</template>

<script setup>
import theToast from '~/components/base/the-toast.vue';

const router = useRouter();
</script>

<style lang="scss">
.layoutCenterContent {
  height: 100%;
  min-height: 100vh;
  display: flex;

  &__left {
    width: 35%;
    max-width: 900px;
    background: white;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    // padding: 20px;
  }

  &__right {
    width: calc(100% - min(35%, 900px));
    background: url('@/assets/images/login4.png') no-repeat center center;
    background-size: cover;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }

  &__logo {
    width: 320px;
    height: auto;
    margin-bottom: 20px;
    position: absolute;
    top: 20px;
    // left: 20px;
  }

  &__main {
    // background: yellow;
    height: auto;
    width: 90%;
    max-width: 900px;
    // border: 1px solid red;
  }
}
</style>
