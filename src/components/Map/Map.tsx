import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import * as turf from '@turf/turf';
import type { Feature, Polygon } from 'geojson';

import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import './Map.scss';

import type { Marker, MapPolygon, SavedState } from '../../types';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

type Props = {
  markers: Marker[];
  onAddMarker: (m: Marker) => void;
  onPolygonsChange: (p: MapPolygon[]) => void;
  loadState: SavedState | null;
};

// centered on Hyderabad
const DEFAULT_CENTER: [number, number] = [78.4867, 17.385];
const DEFAULT_ZOOM = 11;

function Map({ markers, onAddMarker, onPolygonsChange, loadState }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const drawRef = useRef<MapboxDraw | null>(null);
  const markerObjs = useRef<Record<string, mapboxgl.Marker>>({});
  const isDrawing = useRef(false);

  // setup the map once on mount
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
    });

    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: { polygon: true, trash: true },
    });

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.addControl(draw, 'top-right');

    // click to drop a marker (skip while polygon is being drawn)
    map.on('click', (e) => {
      if (isDrawing.current) return;
      onAddMarker({
        id: `m-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        lng: +e.lngLat.lng.toFixed(6),
        lat: +e.lngLat.lat.toFixed(6),
      });
    });

    map.on('draw.modechange', (e: { mode: string }) => {
      isDrawing.current = e.mode === 'draw_polygon';
    });

    // sync draw features back up to parent whenever they change
    const syncPolygons = () => {
      const all = draw.getAll();
      const polys: MapPolygon[] = all.features
        .filter(
          (f): f is Feature<Polygon> =>
            f.geometry?.type === 'Polygon' && f.geometry.coordinates.length > 0,
        )
        .map((f) => ({
          type: 'Feature',
          geometry: f.geometry,
          properties: {
            id: String(f.id ?? `p-${Date.now()}`),
            area: turf.area(f),
          },
        }));
      onPolygonsChange(polys);
    };

    map.on('draw.create', syncPolygons);
    map.on('draw.update', syncPolygons);
    map.on('draw.delete', syncPolygons);

    mapRef.current = map;
    drawRef.current = draw;

    return () => {
      map.remove();
      mapRef.current = null;
      drawRef.current = null;
      markerObjs.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // render markers on map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const existing = markerObjs.current;
    const activeIds = new Set(markers.map((m) => m.id));

    // remove markers that are no longer in state
    Object.keys(existing).forEach((id) => {
      if (!activeIds.has(id)) {
        existing[id].remove();
        delete existing[id];
      }
    });

    // add any new ones
    markers.forEach((m) => {
      if (existing[m.id]) return;
      const marker = new mapboxgl.Marker({ color: '#e11d48' })
        .setLngLat([m.lng, m.lat])
        .setPopup(
          new mapboxgl.Popup({ offset: 24 }).setHTML(
            `<div style="font-size:13px;">
              <b>Marker</b><br/>
              Lng: ${m.lng.toFixed(5)}<br/>
              Lat: ${m.lat.toFixed(5)}
            </div>`,
          ),
        )
        .addTo(map);
      existing[m.id] = marker;
    });
  }, [markers]);

  // handle load/import/clear: replace polygons in the Draw control
  useEffect(() => {
    if (!loadState) return;
    const draw = drawRef.current;
    const map = mapRef.current;
    if (!draw || !map) return;

    const apply = () => {
      draw.deleteAll();
      loadState.polygons.forEach((p) => {
        draw.add({ ...p, id: p.properties.id });
      });
    };

    if (map.isStyleLoaded()) {
      apply();
    } else {
      map.once('load', apply);
    }
  }, [loadState]);

  return <div ref={containerRef} className="map" />;
}

export default Map;
