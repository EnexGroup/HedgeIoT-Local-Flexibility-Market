import { LatLngLiteral } from '@googlemaps/google-maps-services-js';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GoogleMapsService } from './gmap.service';
import { Location } from './location.entity';

@Injectable()
export class LocationService {
  logger: Logger;

  constructor(
    @InjectRepository(Location)
    private locationRepo: Repository<Location>,
    private readonly googleMapsService: GoogleMapsService,
  ) {}

  async getCoordinates(address: string): Promise<LatLngLiteral> {
    const { lat, lng } = await this.googleMapsService.getCoordinates(address);
    return {
      lat: parseFloat(lat.toFixed(6)),
      lng: parseFloat(lng.toFixed(6)),
    };
  }
}
