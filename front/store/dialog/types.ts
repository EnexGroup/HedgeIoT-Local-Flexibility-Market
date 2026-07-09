// import { ToastType } from "~/types/toast"

// type toastType  = typeof ToastType

export interface DialogState {
  type: string; //todo: type must change
  status: boolean;
  message: string;
  title: string;
  attributes: Object;
}

export interface DialogGetters {}

export interface DialogActions {
  set_dialog(data: {
    type: string;
    message: string;
    title: string;
    attributes?: any;
  }): void; //todo: type must change
}
