import { Company } from './auth';

export interface Asset {
  ast_id: number;
  ast_name: string;
  ast_company: Company;
  ast_status: string;
  ast_type: string;
  ast_capacity: number;
  ast_optional_parameters: string;
  ast_activation_test: boolean | null;
  ast_telemetered: boolean | null;
  ast_submetered: boolean | null;
  ast_test: boolean | null;
  ast_node: Node;
  ast_portfolio?: Portfolio | null;
  ast_metering_point_id: string;
}

export interface Node {
  nd_id: number;
  nd_unique_identifier: string;
  nd_name: string;
}

export interface Portfolio {
  prtf_id: number;
  prtf_name: string;
  prtf_node: Node;
}

export namespace TAssetTypes {
  export const GENERATION = 'GENERATION';
  export const CONSUMPTION = 'CONSUMPTION';
  export const BOTH = 'BOTH';
}

export namespace TAssetStatus {
  export const PENDING = 'PENDING';
  export const ACTIVE = 'ACTIVE';
  export const INACTIVE = 'INACTIVE';
  export const REJECTED = 'REJECTED';
}
