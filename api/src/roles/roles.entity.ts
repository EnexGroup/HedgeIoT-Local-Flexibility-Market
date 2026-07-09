import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Company } from '../company/company.entity';

export namespace RolesEnum {
  export const FSP = 'FSP';
  export const DSO = 'DSO';
  export const TSO = 'TSO';
  export const OPERATOR = 'OPERATOR';
}
@Entity()
export class Roles {
  @PrimaryGeneratedColumn()
  rl_id: number;

  @Column({ unique: true })
  rl_name: string;

  @Column({ nullable: true })
  rl_description: string;

  // ------ Relations ------- //
  @OneToMany(() => Company, (company) => company)
  companies: Company[];
}
