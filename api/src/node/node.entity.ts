import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Asset } from '../asset/enities/asset.entity';
import { Portfolio } from '../asset/enities/portfolio.entity';

@Entity()
export class Node {
  @PrimaryGeneratedColumn()
  nd_id: number;

  @Column({ unique: true })
  nd_unique_identifier: string;

  @Column({ nullable: true })
  nd_name: string;

  // Relationships //
  @OneToMany(() => Asset, (asset) => asset.ast_node)
  nd_assets: Asset[];

  @OneToMany(() => Portfolio, (portfolio) => portfolio.prtf_node)
  nd_portfolios: Portfolio[];
}
