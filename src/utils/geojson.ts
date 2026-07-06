import type { FeatureCollection, Feature, Point } from 'geojson';
import type { Marker, MapPolygon, SavedState } from '../types';

// build a GeoJSON FeatureCollection from our app state
export function toGeoJSON(state: SavedState): FeatureCollection {
  const markerFeatures: Feature<Point>[] = state.markers.map((m) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [m.lng, m.lat] },
    properties: { id: m.id, kind: 'marker' },
  }));

  return {
    type: 'FeatureCollection',
    features: [...markerFeatures, ...state.polygons],
  };
}

// parse an imported FeatureCollection back into app state
export function fromGeoJSON(fc: FeatureCollection): SavedState {
  const markers: Marker[] = [];
  const polygons: MapPolygon[] = [];

  fc.features.forEach((f, i) => {
    const props = f.properties || {};
    if (f.geometry.type === 'Point') {
      const [lng, lat] = f.geometry.coordinates;
      markers.push({
        id: (props.id as string) || `imported-m-${i}`,
        lng,
        lat,
      });
    } else if (f.geometry.type === 'Polygon') {
      polygons.push({
        type: 'Feature',
        geometry: f.geometry,
        properties: {
          id: (props.id as string) || `imported-p-${i}`,
          area: (props.area as number) || 0,
        },
      });
    }
  });

  return { markers, polygons };
}

export function downloadJSON(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/geo+json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
