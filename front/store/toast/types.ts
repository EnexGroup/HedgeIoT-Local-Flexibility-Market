import { ToastType } from '~/types/toast';

type toastType = typeof ToastType;

export interface ToastState {
  type: toastType;
  status: boolean;
  message: string;
}

export interface ToastGetters {}

export interface ToastActions {
  set_toast(data: { type: string; message: string }): void; //todo: type must change
}
