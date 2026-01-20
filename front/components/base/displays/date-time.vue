<template>
  <span>
    {{ formattedDate }}
  </span>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
import moment from 'moment';


export default defineComponent({
  
  setup(props) {
    
    return {
      formattedDate: computed(() => {
        if(!props.value || props.value === null) return '-';
        
        const dateTimeFormat = props.format 

        return props.value && moment(props.value).format(dateTimeFormat)
      })
    }
  },
  props: {
    value: {
      type: String as PropType<string | undefined>,
      default: null,
    },
    format: {
      type: String as PropType<string>,
      default: 'DD/MM/YYYY HH:mm:ss',
    }
  },
})
</script>