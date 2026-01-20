export interface Order {
  //todo: might need checking//
  ord_id?: number;
  ord_name: string;
  ord_product_type: string;
  ord_price_quantity_pairs: Array<{ price: number; quantity: number }>;
  ord_fk_mtu_id?: number | null;
  ord_fk_cmp_id?: number | null;
  ord_fk_ast_id?: number | null;
  ord_fk_nd_id?: number | null;
  ord_created_at?: string;
  ord_updated_at?: string;
}

export namespace OrderDirectionEnum {
  export const BUY = 'BUY';
  export const SELL = 'SELL';
}
