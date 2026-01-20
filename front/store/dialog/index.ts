import { defineStore } from "pinia";
import { DialogActions, DialogGetters, DialogState } from "./types";
import { DialogType } from "~/types/dialog";
import { useToastStore } from "../toast";
import { ToastType } from "~/types/toast";

//! Must add types in that //
// This store is specific for the toast component //


export const useDialogStore = defineStore<'dialog', DialogState, any , DialogActions  >(
  'dialog', 
  {
    state:function():DialogState{
      return{
        type: DialogType.DISPLAY,
        status: false,
        message: '',
        title: '',
        attributes:{},
      }
    },
    actions:{
      set_dialog(data) {
        const toastStore = useToastStore()
        try{
          this.type = data.type ?? 'uknown'
          this.message = data.message ?? 'uknown'
          this.title = data.title ?? 'uknown'
          this.attributes = data?.attributes ?? {}
          this.status = true
        }catch(error:any){
          toastStore.set_toast({type:ToastType.ERROR, message:error.message})
        }
    
      },
      
    }


  }
)
