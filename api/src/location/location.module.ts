import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asset } from '../asset/enities/asset.entity';
import { GoogleMapsService } from './gmap.service';
import { LocationService } from './location.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Location]),
    TypeOrmModule.forFeature([Asset]),
  ],
  controllers: [],
  providers: [LocationService, GoogleMapsService],
})
export class LocationModule {}
