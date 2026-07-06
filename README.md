# Interactive Map Application

Interactive map built with React + TypeScript, using Mapbox GL JS and Turf.js.

## Features

- Click on the map to add markers (coordinates shown in the sidebar)
- Draw polygons using the polygon tool; area is calculated with Turf.js
- Click a marker to see its coordinates in a popup
- Save / load the current map state to local storage
- Export map state as GeoJSON, or load a GeoJSON file
- Clear all markers and polygons with one click
- Responsive layout for desktop and mobile

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Add a Mapbox access token. Create a `.env` file in the project root:

   ```
   VITE_MAPBOX_TOKEN=your_mapbox_public_token_here
   ```

   You can get a free token from https://account.mapbox.com/access-tokens/

3. Run the dev server:

   ```bash
   npm run dev
   ```

   Then open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## Folder structure

```
src/
├── App.tsx
├── App.scss
├── index.scss
├── main.tsx
├── types.ts
├── components/
│   ├── Map/
│   │   ├── Map.tsx
│   │   └── Map.scss
│   └── Sidebar/
│       ├── Sidebar.tsx
│       └── Sidebar.scss
├── hooks/
│   └── useLocalStorage.ts
└── utils/
    └── geojson.ts
```

## Tech

- React 18 + TypeScript
- Vite
- SCSS
- Mapbox GL JS
- @mapbox/mapbox-gl-draw
- @turf/turf
