import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/entities/user.entity';

export namespace NotificationStatusEnum {
  export const READ = 'READ';
  export const UNREAD = 'UNREAD';
}

//? Might not use at all
export namespace NotificationTypeEnum {
  export const SYSTEM = 'SYSTEM'; //trigger by the system, e.x error by system
  export const ACTION = 'ACTION'; //trigger by users action
}

@Entity()
export class Notification {
  @PrimaryGeneratedColumn()
  ntf_id: number;

  @Column({ nullable: true })
  ntf_message: string;

  @Column({ default: NotificationStatusEnum.UNREAD })
  ntf_status: string;

  @Column()
  ntf_type: string;

  @Column()
  ntf_event: string;

  // -------- Relations -------- //
  @ManyToOne(() => User, (item: User) => item.usr_notifications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'ntf_fk_usr_id' })
  ntf_user: User;

  // ------- Control date fields -------
  @Column({
    type: 'timestamp',
    name: 'date_created',
    default: () => 'CURRENT_TIMESTAMP',
  })
  ntf_date_created: string;
  @Column({
    type: 'timestamp',
    name: 'date_updated',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  ntf_date_updated: string;

  @DeleteDateColumn({ name: 'date_deleted', type: 'timestamp', nullable: true })
  ntf_date_deleted?: Date;
}
