import { useDispatch, useSelector } from 'react-redux';
import { Crosshair, Info, Trash2, X } from 'lucide-react';
import {
  clearSelectedFeature,
  removeFeatureFromLayer,
} from '../layers/layersSlice.js';
import { requestFlyTo } from '../map/mapSlice.js';
import { computeBoundingBox } from '../../utils/geojsonUtils.js';
import { computeFeatureMetrics } from '../tools/spatialMath.js';
import styles from './FeatureInspector.module.css';

function formatAttributeValue(value) {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return value.toLocaleString();
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export default function FeatureInspector() {
  const dispatch = useDispatch();
  const selected = useSelector((state) => state.layers.selectedFeature);

  if (!selected?.feature) {
    return (
      <div className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <Info size={15} className={styles.headerIcon} />
            <h2>Inspector</h2>
          </div>
        </div>
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No feature selected</p>
          <p className={styles.emptyDesc}>
            Click any point, line, or polygon on the map or select a row in the
            attribute table to view its spatial metrics and attributes.
          </p>
        </div>
      </div>
    );
  }

  const { feature, layerId, layerName, geoId } = selected;
  const geometryType = feature.geometry?.type || 'Unknown';
  const metrics = computeFeatureMetrics(feature);

  const attributeEntries = Object.entries(feature.properties || {}).filter(
    ([key]) => key !== '__geoId'
  );

  const featureTitle =
    feature.properties?.name ||
    feature.properties?.title ||
    feature.properties?.id ||
    `${geometryType} Feature`;

  const handleZoomToFeature = () => {
    const bbox = computeBoundingBox(feature);
    if (bbox) {
      dispatch(requestFlyTo({ bbox, zoom: 11 }));
    }
  };

  const handleDeleteFeature = () => {
    dispatch(removeFeatureFromLayer({ layerId, geoId }));
  };

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <Info size={15} className={styles.headerIcon} />
          <h2>Inspector</h2>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            onClick={handleZoomToFeature}
            className={styles.iconBtn}
            title="Zoom to feature"
            aria-label="Zoom to selected feature"
          >
            <Crosshair size={14} />
          </button>
          <button
            type="button"
            onClick={handleDeleteFeature}
            className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
            title="Delete feature from layer"
            aria-label="Delete selected feature"
          >
            <Trash2 size={14} />
          </button>
          <button
            type="button"
            onClick={() => dispatch(clearSelectedFeature())}
            className={styles.iconBtn}
            title="Clear selection"
            aria-label="Clear selected feature"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.summarySection}>
          <h3 className={styles.featureTitle}>{String(featureTitle)}</h3>
          <div className={styles.metaLine}>
            <span>{layerName || 'Layer'}</span>
            <span aria-hidden="true">·</span>
            <span>{geometryType}</span>
          </div>
        </div>

        {metrics.length > 0 && (
          <section className={styles.section}>
            <h4 className={styles.sectionHeading}>Spatial Metrics</h4>
            <dl className={styles.metricsList}>
              {metrics.map((m) => (
                <div key={m.label} className={styles.metricRow}>
                  <dt>{m.label}</dt>
                  <dd className="mono">{m.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className={styles.section}>
          <h4 className={styles.sectionHeading}>
            Attributes ({attributeEntries.length})
          </h4>
          {attributeEntries.length === 0 ? (
            <p className={styles.noAttributes}>
              This feature contains no attribute properties.
            </p>
          ) : (
            <div className={styles.attrTable}>
              {attributeEntries.map(([key, value]) => (
                <div key={key} className={styles.attrRow}>
                  <span className={styles.attrKey} title={key}>
                    {key}
                  </span>
                  <span
                    className={`${styles.attrValue} ${
                      typeof value === 'number' ? 'tabular-nums' : ''
                    }`}
                  >
                    {formatAttributeValue(value)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
