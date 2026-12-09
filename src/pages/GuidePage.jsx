import { Link } from 'react-router-dom';
import { ArrowLeft, Layers, Ruler, FileJson, Search } from 'lucide-react';
import TopBar from '../components/layout/TopBar.jsx';
import styles from './GuidePage.module.css';

export default function GuidePage() {
  return (
    <div className={styles.page}>
      <TopBar showPanelControls={false} />

      <main className={styles.content}>
        <div className={styles.container}>
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={15} />
            <span>Back to Workspace</span>
          </Link>

          <h1 className={styles.title}>GeoExplorer GIS Reference</h1>
          <p className={styles.lead}>
            Quick technical overview of supported spatial formats, coordinate
            systems, and client-side geospatial tools available in the workspace.
          </p>

          <div className={styles.grid}>
            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <FileJson size={18} className={styles.cardIcon} />
                <h2>GeoJSON Support</h2>
              </div>
              <p>
                Import standard RFC 7946 GeoJSON files (FeatureCollection,
                Feature, Point, LineString, Polygon, and Multi* geometries) in
                WGS84 (EPSG:4326) coordinates.
              </p>
            </section>

            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <Layers size={18} className={styles.cardIcon} />
                <h2>Layer Management</h2>
              </div>
              <p>
                Toggle layer visibility, zoom directly to computed layer bounding
                boxes, inspect tabular attributes, and export modified or
                imported layers back to .geojson.
              </p>
            </section>

            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <Ruler size={18} className={styles.cardIcon} />
                <h2>Turf.js Spatial Analysis</h2>
              </div>
              <p>
                Interactive distance and polygon area measurements computed
                geodesically on the client using Turf.js in meters, kilometers,
                hectares, and square kilometers.
              </p>
            </section>

            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <Search size={18} className={styles.cardIcon} />
                <h2>Location Search</h2>
              </div>
              <p>
                Address and place geocoding powered by OpenStreetMap Nominatim
                REST API via Axios with smooth map camera navigation.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
