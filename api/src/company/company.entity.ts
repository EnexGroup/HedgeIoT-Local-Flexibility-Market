import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Asset } from '../asset/enities/asset.entity';
import { Portfolio } from '../asset/enities/portfolio.entity';
import { Roles } from '../roles/roles.entity';
import { SettlementResults } from '../setllement/settlement.results.entity';
import { User } from '../users/entities/user.entity';

export namespace CompanyStatusEnum {
  export const ACTIVE = 'ACTIVE';
  export const PENDING = 'PENDING';
  export const INACTIVE = 'INACTIVE';
}

@Entity()
export class Company {
  @PrimaryGeneratedColumn()
  cmp_id: number;

  @Column({ nullable: true })
  cmp_name: string;

  @Column({ nullable: true })
  cmp_address: string;

  @Column({ nullable: true })
  cmp_phone: string;

  @Column({ unique: true })
  cmp_vat: string;

  @Column({ nullable: false, default: CompanyStatusEnum.PENDING })
  cmp_status: string;

  // ------ Relations ------- //
  @OneToMany(() => User, (user) => user.usr_company)
  users: User[];

  @OneToMany(() => Asset, (asset) => asset.ast_company)
  assets: Asset[];

  @OneToMany(() => Portfolio, (portfolio) => portfolio.prtf_company)
  portfolios: Portfolio[];

  @OneToMany(
    () => SettlementResults,
    (settlementResults) => settlementResults.company,
  )
  settlementResults: SettlementResults[];

  @ManyToOne(() => Roles, (role) => role.rl_id) // on delete cascade
  @JoinColumn({ name: 'cmp_fk_rl_id' })
  cmp_role: Roles;

  // ------- Control date fields -------
  @Column({
    type: 'timestamp',
    name: 'date_created',
    default: () => 'CURRENT_TIMESTAMP',
  })
  cmp_date_created: string;

  @Column({
    type: 'timestamp',
    name: 'date_updated',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  cmp_date_updated: string;
}
