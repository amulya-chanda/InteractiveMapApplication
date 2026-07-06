import type { Feature, Polygon } from 'geojson';

export type Marker = {
  id: string;
  lng: number;
  lat: number;
};

export type MapPolygon = Feature<Polygon, { id: string; area: number }>;

export type SavedState = {
  markers: Marker[];
  polygons: MapPolygon[];
};
