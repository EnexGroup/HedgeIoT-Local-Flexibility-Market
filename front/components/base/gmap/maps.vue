<template>
  <!-- TODO: set your Google Maps API key here (do not commit real keys) -->
  <google-map
    api-key=""
    class="h-100 w-100"
    :center="center"
    :zoom="zoom"
    :options="mapOptions.options"
  >
    <marker-cluster>
      <Marker
        v-for="(location, i) in locations"
        :key="i"
        :options="{ position: location }"
      >
        <info-window v-if="slots.info">
          <slot name="info" v-bind="{ location }" />
        </info-window>
      </Marker>
    </marker-cluster>
  </google-map>
</template>

<script lang="ts">
import { PropType, useSlots } from 'vue';
import { GoogleMap, Marker, MarkerCluster } from 'vue3-google-map';
import { GoogleMapConfig, GoogleMapPoint } from '~/types/gmap';

export default {
  components: {
    GoogleMap,
    Marker,
    MarkerCluster,
  },
  setup(props) {
    const slots = useSlots();

    const mapOptions: GoogleMapConfig = {
      options: {
        zoomControl: false,
        fullscreenControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
      },
    };

    return { slots, mapOptions };
  },
  props: {
    center: {
      type: Object as PropType<GoogleMapPoint>,
      default: () => ({ lat: 37.9838, lng: 23.7275 }), //! this is athens
    },
    zoom: {
      type: Number as PropType<number>,
      default: 100,
    },
    locations: {
      type: Array as PropType<GoogleMapPoint[]>,
      defualt: () => [{ lat: 37, lng: 23 }],
    },
  },
};
</script>
