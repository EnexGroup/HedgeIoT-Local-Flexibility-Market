import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify';

export default defineNuxtConfig({
  devServer: {
    port: 8080,
  },

  devtools: { enabled: true },

  build: {
    transpile: ['vuetify'],
  },

  css: [
    '@/assets/styles/main.scss',
    '@mdi/font/css/materialdesignicons.min.css',
  ],

  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/png', href: '/logo.png' }],
    },
  },

  modules: [
    (_options, nuxt) => {
      nuxt.hooks.hook('vite:extendConfig', (config) => {
        // @ts-expect-error
        config.plugins.push(vuetify({ autoImport: true }));
      });
    },
    '@pinia/nuxt',
    '@pinia-plugin-persistedstate/nuxt',
  ],

  vite: {
    vue: {
      template: {
        transformAssetUrls,
      },
    },
  },

  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },

  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.API_BASE_URL,
    },
  },

  compatibilityDate: '2024-10-17',
});
