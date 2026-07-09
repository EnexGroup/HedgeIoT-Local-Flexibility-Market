import { defineStore } from "pinia";
import { ToastState, ToastActions, ToastGetters } from "./types";
import { ToastType } from "~/types/toast";

//! Must add types in that //
// This store is specific for the toast component //


export const useToastStore = defineStore<'toast', ToastState, any , ToastActions  >(
  'toast', 
  {
    state:function():ToastState{
      return{
        type: ToastType.SUCCESS,
        status: false,
        message: ''
      }
    },
    actions:{
      async set_toast({type, message}){
        this.type = type
        this.message = message
        this.status = true
      }
    }


  }
)
