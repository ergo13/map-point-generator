import type { OVERPASS_REFS_UNION } from "@/constants/overpassRefs";
import type { BoundingBox, OverpassElement } from "@/types/overpass";
import type { LngLat } from "ymaps3";

import { overpassToYmapPoly } from "@/utils/overpassToYmapPoly";

export type ParsedGeoData = {
  ref: OVERPASS_REFS_UNION;
  name: string;
  polygons: LngLat[][][]; // Для Яндекс.Карт и для конвертации в turf
  bbox: BoundingBox;
};

export type ParsedCity = ParsedGeoData & { districts: ParsedGeoData[] };

export function parseOverpassElements(elements: OverpassElement[]): ParsedCity {
  let city: ParsedCity = {} as ParsedCity;

  elements.forEach((element) => {
    const ref = element.tags.ref || `${Date.now()}-ref`;
    const name = element.tags.name || `${Date.now()}-name`;

    const ymapPolygons = overpassToYmapPoly(element.members);

    const entityInfo: ParsedGeoData = {
      name,
      ref,
      polygons: ymapPolygons,
      bbox: element.bounds,
    };

    if (ref === "RU-MOW") {
      city = { ...entityInfo, districts: [] };
    } else {
      city.districts.push(entityInfo);
    }
  });

  return city;
}
