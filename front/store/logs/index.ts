import { defineStore } from "pinia";
import { useToastStore } from "../toast";
import { LogsActions, LogsGetters, LogsState } from "./types";
import { useAuthStore } from "../auth";
import * as _ from "lodash"


export const useLogsStore = defineStore<'logs',LogsState, any, any>(
  'logs',
  { 
    state:() => {
      return{
        loading:true,
        logs:[]
      }
    },
    getters:{},
    actions:{
      async list(){
        try{
          // Set loading to true
          this.loading = true
          // Get the auth store instance
          const authStore = useAuthStore()
          // Check if user is available
          if (!authStore.user){
            throw new Error("Logs: No user found")
          }
          // Get the user ID
          const userId = authStore?.user.id
          // Call the API to fetch logs
          const result:any[] = await  useNuxtApp().$api.logs.list(userId)
          // Update the logs state with the fetched data
          this.logs = result
          // Set loading to false
          this.loading = false
        }catch(error:any){  
          useToastStore().set_toast({type:'error', message:error.message})
        }
      },
    } 
  }
)