import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Company } from '../../company/company.entity';
import { Node } from '../../node/node.entity';
import { Portfolio } from './portfolio.entity';

export namespace AssetStatus {
  export const ACCEPTED = 'ACTIVE';
  export const REJECTED = 'REJECTED';
  export const PENDING = 'PENDING';
  export const INACTIVE = 'INACTIVE';
}

export namespace AssetType {
  export const GENERATION = 'GENERATION';
  export const CONSUMPTION = 'CONSUMPTION';
  export const BOTH = 'BOTH';
}

@Entity()
export class Asset {
  //! Do no have a unique column //

  //Primary Generated
  @PrimaryGeneratedColumn()
  ast_id: number;

  //Unique metering point id
  @Column({ unique: false, nullable: true })
  ast_metering_point_id: string;

  //Name: Observable only by FSP
  @Column({ nullable: true })
  ast_name: string;

  @Column({ nullable: false, default: AssetStatus.PENDING })
  ast_status: string;

  @Column({ nullable: true })
  ast_capacity: number;

  @Column({ nullable: true })
  ast_type: string;

  // Values changed by DSO //
  @Column({ nullable: true })
  ast_activation_test: boolean;

  @Column({ nullable: true })
  ast_telemetered: boolean;

  @Column({ nullable: true })
  ast_submetered: boolean;

  @Column({ nullable: true })
  ast_test: boolean;

  // ---- Relationships ---- //

  //todo: Must become a relationship with node //
  @ManyToOne(() => Node, (node) => node.nd_assets, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'ast_fk_nd_id' })
  ast_node: Node;

  @ManyToOne(() => Portfolio, (portfolio) => portfolio.prtf_assets, {
    onDelete: 'SET NULL', // If a portfolio deleted , the asset still stays.
  })
  @JoinColumn({ name: 'ast_fk_prtf_id' })
  ast_portfolio: Portfolio;

  @ManyToOne(() => Company, (company) => company.assets, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'ast_fk_cmp_id' })
  ast_company: Company;

  // ------- Control date fields -------
  @Column({
    type: 'timestamp',
    name: 'date_created',
    default: () => 'CURRENT_TIMESTAMP',
  })
  ast_date_created: string;

  @Column({
    type: 'timestamp',
    name: 'date_updated',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  ast_date_updated: string;
}
