# GeoExplorer

**GeoExplorer** is an interactive web-based GIS (Geographic Information System) application built with React, Redux Toolkit, MapLibre GL JS (compatible with Mapbox GL style specification), Turf.js, and Axios. It enables users to visualize, import, manage, query, measure, and export geospatial GeoJSON data inside a responsive dark-themed workspace without requiring any paid API keys.

---

## Core Features

- **Interactive GIS Map (`MapLibre GL JS`)**: Smooth pan/zoom/bearing navigation, metric scale control, live cursor coordinate tracking (`WGS84`), zoom readout, and multi-basemap switching (`Dark`, `Light`, `Streets`, `Satellite`) using free OpenFreeMap vector styles and Esri World Imagery.
- **Layer Management & GeoJSON Import/Export**:
  - Create new custom empty layers with selectable colors directly in the sidebar.
  - Digitize new **Point**, **LineString**, and **Polygon** features onto any active layer directly on the map, or delete features from the inspector.
  - Drag-and-drop or browse local `.geojson` / `.json` files with RFC 7946 validation.
  - Toggle individual layer visibility, zoom to computed layer bounding boxes, inspect attributes, export layers to `.geojson`, or remove layers.
  - Preloaded with sample regional layers (`Point`, `LineString`, and `Polygon` geometries) for immediate exploration.
- **Feature Selection & Spatial Inspector**: Click any map feature (or table row) to highlight it on the map and view its geometry type, Turf.js metrics (coordinates, length, area, perimeter, centroid), and full attribute key-value table.
- **Client-Side Spatial Analysis (`Turf.js`)**:
  - **Distance Measurement**: Click vertices on the map to measure geodesic distances (`m` / `km`) in real time.
  - **Polygon Area Measurement**: Plot 3+ vertices to compute polygon area (`m²`, `ha`, `km²`) dynamically, with undo and clear controls.
- **Synchronized Attribute Table**: Collapsible bottom data grid supporting layer switching, live text filtering, column sorting, numeric alignment, GeoJSON export, and two-way map focus on row click.
- **Location Search (`Axios` + OpenStreetMap Nominatim)**: Debounced place and address geocoding via an isolated Axios service layer with request cancellation and `flyTo` / `fitBounds` map navigation.

---

## Tech Stack

- **Frontend Framework**: React 19, Vite, JavaScript (ES6+)
- **State Management**: Redux Toolkit & React Redux
- **Mapping & Geospatial Math**: MapLibre GL JS, Turf.js (`@turf/turf`)
- **HTTP Client & Routing**: Axios, React Router DOM
- **Styling & Icons**: CSS Modules + CSS Custom Properties, Lucide React

---

## Project Structure

```text
src/
├── app/
│   ├── AppRoutes.jsx            # React Router route configuration
│   └── store.js                 # Redux Toolkit store setup
├── components/
│   └── layout/
│       ├── TopBar.jsx           # Top navigation bar, search slot, panel toggles
│       └── WorkspaceLayout.jsx  # Responsive GIS workspace grid
├── data/
│   └── sampleLayers.js          # Built-in sample GeoJSON datasets
├── features/
│   ├── attributeTable/          # Bottom attribute table with filtering & sorting
│   ├── inspector/               # Right panel for selected feature details
│   ├── layers/                  # Left sidebar layer list & GeoJSON importer
│   ├── map/                     # MapLibre GL hook, status bar, basemap config
│   ├── search/                  # Debounced Nominatim location search
│   └── tools/                   # Turf.js measurement toolbar & spatial math
├── hooks/
│   └── useDebounce.js           # Reusable debounce hook
├── pages/
│   ├── GuidePage.jsx            # Technical reference route (/guide)
│   └── WorkspacePage.jsx        # Main GIS workspace route (/)
├── services/
│   ├── apiClient.js             # Configured Axios instance
│   └── geocodingService.js      # OpenStreetMap Nominatim REST API client
├── styles/
│   ├── global.css               # Global resets, scrollbars, MapLibre overrides
│   └── variables.css            # Dark GIS design tokens
├── utils/
│   ├── fileExport.js            # GeoJSON download utility
│   └── geojsonUtils.js          # GeoJSON validation, normalization, bbox
├── App.jsx
└── main.jsx
```

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/geoexplorer.git
   cd geoexplorer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   GeoExplorer runs **100% free out of the box with no API keys or accounts required**, powered by MapLibre GL JS, OpenFreeMap vector basemaps, Esri World Imagery, and OpenStreetMap Nominatim.

4. Build for production:
   ```bash
   npm run build
   ```

---

## License

MIT License — feel free to use and adapt for portfolio or educational purposes.
