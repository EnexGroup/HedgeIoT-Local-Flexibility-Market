<template>
  <v-snackbar
    :class="[$options.name, toastStore.type]"
    v-model="toastStore.status"
    variant="elevated"
  >

    {{ toastStore.message }}

    <template v-slot:actions>
      <v-btn variant="compact" icon="mdi-close" @click="toastStore.status=false"></v-btn>
    </template>
  </v-snackbar>  
</template>


<script>
import { useToastStore } from '~/store'


export default {
  name:"theToast",
  setup(){
    const toastStore = useToastStore()
    
    return {
      toastStore
    }
  }
}
</script>


<style lang="scss">

.v-snackbar__wrapper {      
  color:white;
  font-size: 30px !important;
  font-weight: 1900 !important; 
}

.success{
  .v-snackbar__wrapper{
    background:linear-gradient(260deg, rgba(255,193,5,1) 0%, rgba(38,168,130,0.8) 20%) !important
  }
} 


.error{
  .v-snackbar__wrapper{
    background:#B00020;
  }
}


.warn{
  .v-snackbar__wrapper{
    background:#FB8C00;
  }
}

.info{
  .v-snackbar__wrapper{
    background:#2196F3;
  }
}
</style>