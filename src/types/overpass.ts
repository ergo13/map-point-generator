import type { OVERPASS_REFS_UNION } from "@/constants/overpassRefs";

export type Geometry = {
  lat: number;
  lon: number;
};

export type OverpassMember = {
  role: "outer";
  geometry: Geometry[];
};

export type BoundingBox = {
  minlat: number;
  minlon: number;
  maxlat: number;
  maxlon: number;
};

export type OverpassElement = {
  bounds: BoundingBox;
  members: OverpassMember[];
  tags: {
    ref: OVERPASS_REFS_UNION;
    name: string;
  };
};

export type OverpassResponse = {
  elements: OverpassElement[];
};
