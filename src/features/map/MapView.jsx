import { useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useMapbox } from './useMapbox.js';
import MeasureToolbar from '../tools/MeasureToolbar.jsx';
import MapStatusBar from './MapStatusBar.jsx';
import styles from './MapView.module.css';

export default function MapView() {
  const containerRef = useRef(null);
  const { mapError } = useMapbox(containerRef);

  return (
    <div className={styles.wrapper}>
      <div className={styles.canvasWrap}>
        <div ref={containerRef} className={styles.mapContainer} />

        <MeasureToolbar />

        {mapError && (
          <div className={styles.errorOverlay} role="alert">
            <AlertTriangle size={20} />
            <div>
              <strong>Map Initialization Error</strong>
              <p>{mapError}</p>
            </div>
          </div>
        )}
      </div>

      <MapStatusBar />
    </div>
  );
}
