import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Company } from '../company/company.entity';

@Entity()
export class SettlementResults {
  @PrimaryGeneratedColumn()
  stlrs_id: number;

  @Column({ type: 'timestamp' })
  stlrs_reference_day: string;

  @Column('decimal', { precision: 10, scale: 2, nullable: false, default: 0 })
  stlrs_quantity_buy: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: false, default: 0 })
  stlrs_quantity_sell: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: false, default: 0 })
  stlrs_total_daily_amount: number;

  // ------ Relations ------- //
  @ManyToOne(() => Company, (company) => company.settlementResults)
  @JoinColumn({ name: 'stlrs_fk_cmp_id' })
  company: Company;

  // ------- Control date fields -------
  @Column({
    type: 'timestamp',
    name: 'date_created',
    default: () => 'CURRENT_TIMESTAMP',
  })
  stlrs_date_created: string;

  @Column({
    type: 'timestamp',
    name: 'date_updated',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  stlrs_date_updated: string;
}
