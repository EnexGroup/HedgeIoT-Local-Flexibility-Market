import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Node } from '../node/node.entity';
import { Order } from '../orders/order.entity';
import { MTUEntity } from '../timeframes/entities/mtu.entity';

@Entity()
export class AggregatedCurvePoint {
  //! agcp: Aggregated Orders Curve Point

  @PrimaryGeneratedColumn()
  agcp_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  agcp_price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  agcp_quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  agcp_differential_quantity: number;

  @Column({ nullable: true })
  agcp_direction: string; //! this is typeof OrderDirectionEnum

  //! Clearing detail - Completed after solving
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  agcp_clearing_price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  agcp_clearing_quantity: number;

  // ---- Relations ---- //
  //! On Delete - Cascade delete
  @ManyToOne(() => MTUEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agcp_fk_mtu_id' })
  agcp_mtu: MTUEntity;

  @ManyToOne(() => Node, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agcp_fk_nd_id' })
  agcp_node: Node;

  //! I don't want to delete order - Only soft delete is allowed
  @ManyToOne(() => Order)
  @JoinColumn({ name: 'agcp_fk_ord_id' })
  agcp_order: Order;

  // ------- Control date fields -------
  @Column({
    type: 'timestamp',
    name: 'agcp_date_created',
    default: () => 'CURRENT_TIMESTAMP',
  })
  agcp_date_created: string;

  @Column({
    type: 'timestamp',
    name: 'agcp_date_updated',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  agcp_date_updated: string;

  // @DeleteDateColumn({ nullable: true })
  // agcp_date_deleted: string;
}
