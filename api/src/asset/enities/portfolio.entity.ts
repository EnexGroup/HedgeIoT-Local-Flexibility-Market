import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Company } from '../../company/company.entity';
import { Node } from '../../node/node.entity';
import { Asset } from './asset.entity';

// This is the Portfolio entity
// A portfolio is a collection of assets.
// 1. Portofolio contains multiple connection withn assets.
// 2. All assets contained in one portfolio must be in the same node
// 3. One Asset can be in one portfolio
@Entity()
export class Portfolio {
  @PrimaryGeneratedColumn()
  prtf_id: number;

  @Column({ nullable: true })
  prtf_name: string;

  // ---- Relationships ---- //

  @OneToMany(() => Asset, (asset) => asset.ast_portfolio)
  prtf_assets: Asset[];

  @ManyToOne(() => Company, (company) => company.portfolios, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'prtf_fk_cmp_id' })
  prtf_company: Company;

  @ManyToOne(() => Node, (node: Node) => node.nd_portfolios)
  @JoinColumn({ name: 'prft_fk_nd_id' })
  prtf_node: Node;

  //!Important
  //todo: Investigate if it is usefull to have a connection on ORDERS
  //todo: The reverse connection is already exists

  // ------- Control date fields -------
  @Column({
    type: 'timestamp',
    name: 'date_created',
    default: () => 'CURRENT_TIMESTAMP',
  })
  prtf_date_created: string;

  @Column({
    type: 'timestamp',
    name: 'date_updated',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  prtf_date_updated: string;
}
