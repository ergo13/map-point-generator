import { OVERPASS_REF_TO_COLOR } from "@/constants/colors";
import type { ParsedGeoData } from "@/services/geoDataService";
import type { Geometry } from "@yandex/ymaps3-types/imperative/YMapFeature/types";

export function ymPolygonFeature(district: ParsedGeoData) {
  const { YMapFeature } = ymaps3;
  const isMultyPolygon = district.polygons.length > 1;
  const geometry: Geometry = {} as Geometry;
  const color = OVERPASS_REF_TO_COLOR[district.ref];
  
  if (isMultyPolygon) {
    geometry.type = "MultiPolygon";
    geometry.coordinates = district.polygons;
  } else {
    geometry.type = "Polygon";
    geometry.coordinates = district.polygons[0]!;
  }


  return new YMapFeature({
    geometry,
    style: {
      stroke: [
        {
          color: color,
          width: 3,
        },
      ],
      fill: color,
    },
  });
}
