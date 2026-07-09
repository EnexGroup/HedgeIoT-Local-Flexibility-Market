export interface LogsState {
  loading: boolean,
  logs: any[]
}

export interface LogsGetters {}

export interface LogsActions {

  list():Promise<any[]>

}