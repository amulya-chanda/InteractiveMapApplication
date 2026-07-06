import { useEffect, useState } from 'react';
import Map from './components/Map/Map';
import Sidebar from './components/Sidebar/Sidebar';
import type { Marker, MapPolygon, SavedState } from './types';
import { toGeoJSON, fromGeoJSON, downloadJSON } from './utils/geojson';
import { saveToStorage, loadFromStorage, hasSavedState } from './hooks/useLocalStorage';
import './App.scss';

function App() {
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [polygons, setPolygons] = useState<MapPolygon[]>([]);
  const [pendingLoad, setPendingLoad] = useState<SavedState | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [message, setMessage] = useState('');
  const [savedExists, setSavedExists] = useState(false);

  useEffect(() => {
    setSavedExists(hasSavedState());
  }, []);

  // clear toast after a couple seconds
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 2000);
    return () => clearTimeout(t);
  }, [message]);

  const addMarker = (m: Marker) => {
    setMarkers((prev) => [...prev, m]);
  };

  const clearAll = () => {
    setMarkers([]);
    setPolygons([]);
    setPendingLoad({ markers: [], polygons: [] });
    setTimeout(() => setPendingLoad(null), 0);
    setMessage('Cleared');
  };

  const handleSave = () => {
    saveToStorage({ markers, polygons });
    setSavedExists(true);
    setMessage('Saved');
  };

  const handleLoad = () => {
    const data = loadFromStorage();
    if (!data) {
      setMessage('Nothing saved yet');
      return;
    }
    setMarkers(data.markers);
    setPolygons(data.polygons);
    setPendingLoad(data);
    setTimeout(() => setPendingLoad(null), 0);
    setMessage('Loaded');
  };

  const handleExport = () => {
    downloadJSON(toGeoJSON({ markers, polygons }), 'map-export.geojson');
    setMessage('Exported');
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const fc = JSON.parse(text);
      if (fc.type !== 'FeatureCollection') {
        setMessage('Not a valid GeoJSON file');
        return;
      }
      const data = fromGeoJSON(fc);
      setMarkers(data.markers);
      setPolygons(data.polygons);
      setPendingLoad(data);
      setTimeout(() => setPendingLoad(null), 0);
      setMessage(`Imported ${data.markers.length} markers, ${data.polygons.length} polygons`);
    } catch (err) {
      console.error(err);
      setMessage('Failed to import file');
    }
  };

  return (
    <div className="app">
      {!showSidebar && (
        <button className="menu-btn" onClick={() => setShowSidebar(true)}>
          ☰ Panel
        </button>
      )}

      {showSidebar && (
        <Sidebar
          markers={markers}
          polygons={polygons}
          onSave={handleSave}
          onLoad={handleLoad}
          onClear={clearAll}
          onExport={handleExport}
          onImport={handleImport}
          onClose={() => setShowSidebar(false)}
          hasSaved={savedExists}
        />
      )}

      <Map
        markers={markers}
        onAddMarker={addMarker}
        onPolygonsChange={setPolygons}
        loadState={pendingLoad}
      />

      {message && <div className="toast">{message}</div>}
    </div>
  );
}

export default App;
