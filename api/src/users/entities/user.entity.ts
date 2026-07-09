import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Company } from '../../company/company.entity';
import { Notification } from '../../notifications/notification.entity';
import { UserCredentials } from './user-credentials.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  usr_id: number;

  @Column({ unique: true })
  usr_email: string;

  @Column()
  usr_name: string;

  @Column({ default: true })
  usr_active: boolean;

  // ------- Relations ------- //
  @OneToOne(
    () => UserCredentials,
    (userCredentials) => userCredentials.ucrd_fk_usr_id,
    {
      cascade: true,
      onDelete: 'CASCADE',
    },
  )
  usr_credentials: UserCredentials;

  @ManyToOne(() => Company, (company) => company.cmp_id, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'usr_fk_cmp_id' })
  usr_company: Company;

  @OneToMany(() => Notification, (item: Notification) => item.ntf_user, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'usr_notifications' })
  usr_notifications: Notification[];

  // ------- Control date fields -------
  @Column({
    type: 'timestamp',
    name: 'date_created',
    default: () => 'CURRENT_TIMESTAMP',
  })
  usr_date_created: string;

  @Column({
    type: 'timestamp',
    name: 'date_updated',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  usr_date_updated: string;
}
