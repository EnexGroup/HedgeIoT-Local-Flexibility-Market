<template>
  <!-- TODO: set your Google Maps API key here (do not commit real keys) -->
  <google-map
    api-key=""
    style="width: 100%; height: 500px"
    :center="center"
    :zoom="5"
  >
    <Polygon :options="areas" />
  </google-map>
</template>

<script lang="ts">
import { GoogleMap, Polygon } from 'vue3-google-map';
import { GoogleMapPoint } from '~/types/gmap';

export default {
  components: {
    GoogleMap,
    Polygon,
  },
  setup(props) {
    const areas = {
      paths: props.polygons,
      strokeColor: '#FC44DF',
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: '#FCC0DF',
      fillOpacity: 0.35,
    };

    return {
      areas,
    };
  },
  props: {
    center: {
      type: Object as PropType<GoogleMapPoint>,
      default: () => ({ lat: 37.9838, lng: 23.7275 }), //! this is athens
    },
    zoom: {
      type: Number as PropType<number>,
      default: 10,
    },
    polygons: {
      type: Array as PropType<any[]>,
      defualt: () => [],
    },
  },
};
</script>
