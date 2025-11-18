import type { LngLat } from "ymaps3";
import type { OverpassMember, Geometry } from "@/types/overpass";
import { polygon, multiPolygon } from "@turf/helpers";
import type { Feature, MultiPolygon, Polygon } from "geojson";

function pointCompare(point1: LngLat, point2: LngLat): boolean {
  return point1[0] === point2[0] && point1[1] === point2[1];
}

function createPolygons(ways: LngLat[][]): LngLat[][][] {
  if (!ways.length) return [];

  const polygons: LngLat[][][] = [];
  const bufferPolygons: LngLat[][] = [...ways];

  while (bufferPolygons.length > 0) {
    const currentPolygon = [...bufferPolygons[0]!];
    bufferPolygons.splice(0, 1);

    let connectingProcess = true;

    while (connectingProcess && bufferPolygons.length > 0) {
      let reverse = false;
      connectingProcess = false;

      const lastPoint = currentPolygon[currentPolygon.length - 1]!;
      let nextWayIndex = bufferPolygons.findIndex((way) => {
        return pointCompare(way[0]!, lastPoint);
      });

      if (nextWayIndex === -1) {
        reverse = true;
        nextWayIndex = bufferPolygons.findIndex((way) => {
          const lastWayPoint = way[way.length - 1]!;
          return pointCompare(lastWayPoint, lastPoint);
        });
      }

      if (nextWayIndex !== -1) {
        let nextWay = bufferPolygons.splice(nextWayIndex, 1)[0]!;
        const addNextWay = reverse ? [...nextWay].reverse() : nextWay;
        currentPolygon.push(...addNextWay);
        connectingProcess = true;
      }
    }

    polygons.push([currentPolygon]);
  }

  return polygons;
}

export function ymapPolyToTurf(polygons: LngLat[][][]): Feature<Polygon | MultiPolygon> {
  if (polygons.length === 1) {
    return polygon(polygons[0] as number[][][]);
  }

  return multiPolygon(polygons as number[][][][]);
}

export function overpassToYmapPoly(
  overpassMembers: OverpassMember[]
): LngLat[][][] {
  const ways: LngLat[][] = overpassMembers
    .filter((item) => item.role === "outer")
    .map((item) => item.geometry.map((item) => [item.lon, item.lat]));

  return createPolygons(ways);
}
