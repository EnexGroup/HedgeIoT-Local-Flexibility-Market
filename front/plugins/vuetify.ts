// import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify';

import { VDateInput } from 'vuetify/labs/VDateInput';
import 'vuetify/styles';
import { colors } from '~/assets/styles/colors';

const myCustomLightTheme = {
  dark: false,
  colors: colors,
};

export default defineNuxtPlugin((app) => {
  const vuetify = createVuetify({
    theme: {
      defaultTheme: 'myCustomLightTheme',
      themes: {
        myCustomLightTheme,
      },
    },

    icons: {
      defaultSet: 'mdi',
    },
    defaults: {
      VTextField: {
        variant: 'outlined',
      },
    },
    // Removed invalid 'breakpoint' property as it is not part of VuetifyOptions
    components: {
      VDateInput,
    },
  });
  app.vueApp.use(vuetify);
});
