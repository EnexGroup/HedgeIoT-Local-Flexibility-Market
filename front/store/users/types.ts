import { User } from "~/types/auth";

export interface UserState {
  loading : boolean,
  users: User[]
}

export interface UserGetters {

}

export interface UserActions {
  list():void 
}