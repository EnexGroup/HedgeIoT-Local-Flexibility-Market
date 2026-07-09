export interface User {
  usr_id: number;
  usr_name: string;
  usr_email: string;
  usr_company: Company;
  usr_active: boolean;
  usr_date_updated: string;
  usr_date_created: string;
}

export interface Company {
  cmp_id: number;
  cmp_name: string;
  cmp_address: string;
  cmp_phone: string;
  cmp_date_updated: string;
  cmp_date_created: string;
  cmp_role: Role;
  cmp_status: string;
}

export interface Role {
  rl_id: number;
  rl_name: string;
  rl_description: string;
}

export namespace TRole {
  export const OPERATOR = 'OPERATOR';
  export const DSO = 'DSO';
  export const TSO = 'TSO';
  export const FSP = 'FSP';
}
