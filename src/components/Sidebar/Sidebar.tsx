import { useRef } from 'react';
import type { Marker, MapPolygon } from '../../types';
import './Sidebar.scss';

type Props = {
  markers: Marker[];
  polygons: MapPolygon[];
  onSave: () => void;
  onLoad: () => void;
  onClear: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onClose: () => void;
  hasSaved: boolean;
};

function formatArea(sqm: number) {
  if (sqm >= 1_000_000) return `${(sqm / 1_000_000).toFixed(2)} km²`;
  if (sqm >= 10_000) return `${(sqm / 10_000).toFixed(2)} ha`;
  return `${sqm.toFixed(2)} m²`;
}

function Sidebar(props: Props) {
  const fileInput = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) props.onImport(file);
    e.target.value = '';
  };

  const { markers, polygons } = props;
  const isEmpty = markers.length === 0 && polygons.length === 0;

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Map Controls</h2>
        <button className="close-btn" onClick={props.onClose}>
          ×
        </button>
      </div>

      <div className="controls">
        <button onClick={props.onSave}>Save</button>
        <button onClick={props.onLoad} disabled={!props.hasSaved}>
          Load
        </button>
        <button onClick={props.onExport}>Export</button>
        <button onClick={() => fileInput.current?.click()}>Import</button>
        <button className="danger" onClick={props.onClear} disabled={isEmpty}>
          Clear All
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".geojson,.json,application/geo+json"
          onChange={handleFile}
          hidden
        />
      </div>

      <div className="section">
        <h3>Markers ({markers.length})</h3>
        {markers.length === 0 ? (
          <p className="empty">Click on the map to add markers</p>
        ) : (
          <ul className="items">
            {markers.map((m, i) => (
              <li key={m.id}>
                <span className="idx">{i + 1}</span>
                <span className="coords">
                  {m.lng.toFixed(5)}, {m.lat.toFixed(5)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="section">
        <h3>Polygons ({polygons.length})</h3>
        {polygons.length === 0 ? (
          <p className="empty">Use the polygon tool to draw one</p>
        ) : (
          <ul className="items">
            {polygons.map((p, i) => (
              <li key={p.properties.id}>
                <span className="idx">{i + 1}</span>
                <span className="area">{formatArea(p.properties.area)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Sidebar;
