import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity()
export class UserCredentials {
  @PrimaryGeneratedColumn()
  ucrd_id: number;

  @Column('text')
  ucrd_password: string;

  @Column('text', { nullable: true })
  ucrd_refresh_token: string;

  @Column({ default: true })
  ucrd_reset_password: boolean;

  // ------- Relations ------- //
  @OneToOne(() => User, (user) => user.usr_id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ucrd_fk_usr_id' })
  ucrd_fk_usr_id: User;

  // ------- Control date fields ------- //
  @Column({
    type: 'timestamp',
    name: 'date_created',
    default: () => 'CURRENT_TIMESTAMP',
  })
  ucrd_date_created: string;

  @Column({
    type: 'timestamp',
    name: 'date_updated',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  ucrd_date_updated: string;
}
