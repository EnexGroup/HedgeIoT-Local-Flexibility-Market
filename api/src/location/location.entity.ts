import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Asset } from '../asset/enities/asset.entity';

@Entity()
export class Location {
  @PrimaryGeneratedColumn()
  lc_id: number;

  @Column({ unique: false }) //todo: might be unique later
  lc_address: string;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
  lc_lng: number;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
  lc_lat: number;
  // --- ralationship ----
  @OneToMany(() => Asset, (asset) => asset)
  asset: Asset;
  // ------- Control date fields -------
  @Column({
    type: 'timestamp',
    name: 'date_created',
    default: () => 'CURRENT_TIMESTAMP',
  })
  lc_date_created: string;

  @Column({
    type: 'timestamp',
    name: 'date_updated',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  lc_date_updated: string;
}
