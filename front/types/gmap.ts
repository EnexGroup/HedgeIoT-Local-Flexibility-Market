export interface GoogleMapMarker {
  position: GoogleMapPoint
}

export interface GoogleMapPoint {
  lat: number
  lng: number
}

export interface GoogleMapConfig {
  options?: {
    zoomControl?: boolean
    mapTypeControl?: boolean
    scaleControl?: boolean
    streetViewControl?: boolean
    rotateControl?: boolean
    fullscreenControl?: boolean
    disableDefaultUi?: boolean
  }
}