import { Client, LatLngLiteral } from '@googlemaps/google-maps-services-js';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GoogleMapsService extends Client {
  private readonly accessKey = process.env.GOOGLE_MAPS_ACCESS_KEY;

  constructor() {
    super();
  }

  //todo: failed to work over proxy//
  async getCoordinates(address: string): Promise<LatLngLiteral> {
    //todo: Add try catch based on status return
    const googleRes = await this.geocode({
      params: {
        address: address,
        key: this.accessKey,
      },
      proxy: false,
    });

    const { lng, lat } = googleRes.data.results[0].geometry.location;
    return { lng, lat };
  }
}
