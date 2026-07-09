import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Log {
  @PrimaryGeneratedColumn()
  lg_id: number;

  // @ManyToOne(() => User, (user) => user.usr_id)
  // @JoinColumn({ name: 'lg_fk_user_id' })
  // lg_fk_user_id: User;

  @Column({ nullable: true })
  lg_statusCode: number | null;

  @Column({ nullable: true })
  lg_method: string;

  @Column({ nullable: true })
  lg_url: string;

  @Column({ type: 'json', nullable: true })
  lg_body: string | null;

  @Column({ type: 'json', nullable: true })
  lg_query: string | null;

  @Column({
    type: 'timestamp',
    name: 'lg_timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  lg_timestamp: string;
}
