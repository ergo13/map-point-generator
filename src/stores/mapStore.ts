import { onMounted, ref, shallowRef, toRaw, watch, type Ref } from "vue";
import { defineStore } from "pinia";

import type { OVERPASS_REFS_UNION } from "@/constants/overpassRefs";
import type { LngLat, YMap, YMapFeature, YMapMarker } from "ymaps3";
import type { Feature, Point } from "geojson";
import type { SimplifiedMarkers } from "@/types/markers";
import type { OverpassResponse } from "@/types/overpass";

import { makeOverpassRequest } from "@/api/overpass";
import {
  parseOverpassElements,
  type ParsedCity,
} from "@/services/geoDataService";
import { ymPolygonFeature } from "@/utils/ym/ymPolygonFeature";
import { ymapPolyToTurf } from "@/utils/overpassToYmapPoly";
import { generatePointsInPolygon } from "@/utils/pointsGen";
import { booleanPointInPolygon } from "@turf/turf";
import { ymMapMarkerEl } from "@/utils/ym/ymMarkerEl";
import mockOverpass from "@/mocks/overpassResponseMock.json";

export const useMapStore = defineStore("map", () => {
  const dataLoading = ref<boolean>(false)

  const map = shallowRef<YMap | null>(null);
  const moscowLocation = {
    center: [37.6100, 55.7600],
    zoom: 8,
  };
  async function initMap(el: Ref<HTMLElement | null>) {
    try {
      await ymaps3.ready;

      if (!el.value) return;

      const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer } = ymaps3;

      map.value = new YMap(
        el.value,
        {
          location: moscowLocation,
        },
        [new YMapDefaultSchemeLayer({}), new YMapDefaultFeaturesLayer({})]
      );
    } catch (error) {
      console.error("Ошибка при инициализации карты:", error);
    }
  }

  const city = shallowRef<ParsedCity | null>(null);
  const fetchCity = async () => {
    try {
      dataLoading.value = true
      const response = await makeOverpassRequest();
      const processedElements = parseOverpassElements(response.elements);
      city.value = processedElements;
    } catch (error) {
      console.error(error);
      const processedElements = parseOverpassElements(
        (mockOverpass as OverpassResponse).elements
      );
      city.value = processedElements;
    } finally {
      dataLoading.value = false
    }
  };

  const polygonsFeatures: YMapFeature[] = [];
  const drawPolygons = () => {
    if (!city.value) return;

    if (polygonsFeatures.length) {
      polygonsFeatures.forEach((poly) => {
        map.value?.removeChild(poly as any);
      });
    }

    city.value.districts.forEach((district) => {
      const polygonFeature = ymPolygonFeature(district);
      map.value?.addChild(polygonFeature);
      polygonsFeatures.push(polygonFeature);
    });
  };

  const markersFeatures: Map<OVERPASS_REFS_UNION, YMapMarker[]> = new Map();
  const simplifiedMarkers = ref<SimplifiedMarkers[]>([]);

  const generatePoints = () => {
    if (!city.value) return null;
    if (simplifiedMarkers.value.length) {
      simplifiedMarkers.value = [];
    }

    const pointsInCity = generatePointsInPolygon(
      city.value.bbox,
      ymapPolyToTurf(toRaw(city.value.polygons))
    );

    const allPoints = [...pointsInCity];
    const pointsByDistrict = new Map<OVERPASS_REFS_UNION, Feature<Point>[]>();

    city.value.districts.forEach((district) => {
      const districtPolygon = ymapPolyToTurf(toRaw(district.polygons));
      const pointsInDistrict: Feature<Point>[] = [];

      for (let i = allPoints.length - 1; i >= 0; i--) {
        const point = allPoints[i]! as Feature<Point>;
        if (booleanPointInPolygon(point, districtPolygon)) {
          pointsInDistrict.push(point);
          allPoints.splice(i, 1);
        }
      }
      pointsByDistrict.set(district.ref, pointsInDistrict);
      simplifiedMarkers.value.push({
        text: district.ref,
        count: pointsInDistrict.length,
      });
    });

    return pointsByDistrict;
  };
  const drawPoints = () => {
    if (markersFeatures.size) {
      markersFeatures.forEach((markersFeatures) => {
        markersFeatures.forEach((markerFeature) => {
          map.value?.removeChild(markerFeature as any);
        });
      });
    }

    const { YMapMarker } = ymaps3;
    const points = generatePoints();

    if (!points) return null;

    points.forEach((val, key) => {
      const yaMarkers: YMapMarker[] = [];

      val.forEach((item) => {
        const markEl = ymMapMarkerEl("div", key);
        const marker = new YMapMarker(
          { coordinates: item.geometry.coordinates as LngLat },
          markEl
        );

        map.value?.addChild(marker);
        yaMarkers.push(marker);
      });
      markersFeatures.set(key, yaMarkers);
    });
  };
  const tooglePointVisibility = (districtRef: OVERPASS_REFS_UNION) => {
    const targetMarkers = markersFeatures.get(districtRef);
    if (targetMarkers) {
      targetMarkers.forEach((marker) => {
        marker.parent
          ? map.value?.removeChild(marker)
          : map.value?.addChild(marker);
      });
    }
  };

  onMounted(() => {
    fetchCity();
  });

  watch([city, map], (newCity) => {
    if (newCity && map.value) {
      drawPolygons();
      drawPoints();
    }
  });

  return {
    initMap,
    fetchCity,
    drawPoints,
    tooglePointVisibility,
    simplifiedMarkers,
    city,
    dataLoading
  };
});
