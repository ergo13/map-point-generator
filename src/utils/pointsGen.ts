import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Point,
  Polygon,
} from "geojson";
import type { BoundingBox } from "@/types/overpass";
import { randomPoint } from "@turf/random";
import { pointsWithinPolygon } from "@turf/turf";

function pointsGen(
  cityBounds: BoundingBox,
  pointsCount = 500
): FeatureCollection<Point> {
  const bbox: [number, number, number, number] = [
    cityBounds.minlon,
    cityBounds.minlat,
    cityBounds.maxlon,
    cityBounds.maxlat,
  ];

  return randomPoint(pointsCount, { bbox });
}

export function generatePointsInPolygon(
  cityBounds: BoundingBox,
  polygon: Feature<Polygon | MultiPolygon>,
  minCount: number = 100,
) {
  const result = [];

  while (result.length < minCount) {
    const points = pointsGen(cityBounds); 
    const pointsInPolygon = pointsWithinPolygon(points, polygon);
    result.push(...pointsInPolygon.features);
  }
  return result.slice(0, minCount);
}
