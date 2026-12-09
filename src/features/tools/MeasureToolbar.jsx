import { useDispatch, useSelector } from 'react-redux';
import {
  MousePointer,
  MapPinPlus,
  Spline,
  Pentagon,
  Ruler,
  Square,
  Undo2,
  Trash2,
  Check,
  Plus,
} from 'lucide-react';
import {
  setActiveTool,
  setDraftFeatureName,
  undoMeasurePoint,
  clearMeasurePoints,
  setInspectorOpen,
  TOOL_MODES,
} from './toolsSlice.js';
import {
  addFeatureToLayer,
  createEmptyLayer,
  setActiveLayer,
} from '../layers/layersSlice.js';
import {
  measureDistanceKm,
  measureAreaSqMeters,
  formatDistance,
  formatArea,
} from './spatialMath.js';
import styles from './MeasureToolbar.module.css';

export default function MeasureToolbar() {
  const dispatch = useDispatch();
  const activeTool = useSelector((state) => state.tools.activeTool);
  const measurePoints = useSelector((state) => state.tools.measurePoints);
  const draftFeatureName = useSelector((state) => state.tools.draftFeatureName);
  const layers = useSelector((state) => state.layers.items);
  const activeLayerId = useSelector((state) => state.layers.activeLayerId);

  const targetLayer =
    layers.find((l) => l.id === activeLayerId) || layers[0] || null;

  const isMeasuring =
    activeTool === TOOL_MODES.MEASURE_DISTANCE ||
    activeTool === TOOL_MODES.MEASURE_AREA;

  const isDrawing =
    activeTool === TOOL_MODES.DRAW_POINT ||
    activeTool === TOOL_MODES.DRAW_LINE ||
    activeTool === TOOL_MODES.DRAW_POLYGON;

  const canFinishLine =
    activeTool === TOOL_MODES.DRAW_LINE && measurePoints.length >= 2;
  const canFinishPolygon =
    activeTool === TOOL_MODES.DRAW_POLYGON && measurePoints.length >= 3;

  const readout =
    activeTool === TOOL_MODES.MEASURE_DISTANCE ||
    activeTool === TOOL_MODES.DRAW_LINE
      ? formatDistance(measureDistanceKm(measurePoints))
      : activeTool === TOOL_MODES.MEASURE_AREA ||
          activeTool === TOOL_MODES.DRAW_POLYGON
        ? formatArea(measureAreaSqMeters(measurePoints))
        : null;

  const handleSaveDrawnFeature = () => {
    if (!targetLayer) return;

    if (canFinishLine) {
      dispatch(
        addFeatureToLayer({
          layerId: targetLayer.id,
          geometry: {
            type: 'LineString',
            coordinates: measurePoints,
          },
          properties: {
            name: draftFeatureName || undefined,
          },
        })
      );
      dispatch(clearMeasurePoints());
      dispatch(setDraftFeatureName(''));
      dispatch(setInspectorOpen(true));
    } else if (canFinishPolygon) {
      dispatch(
        addFeatureToLayer({
          layerId: targetLayer.id,
          geometry: {
            type: 'Polygon',
            coordinates: [[...measurePoints, measurePoints[0]]],
          },
          properties: {
            name: draftFeatureName || undefined,
          },
        })
      );
      dispatch(clearMeasurePoints());
      dispatch(setDraftFeatureName(''));
      dispatch(setInspectorOpen(true));
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar} role="toolbar" aria-label="Map interaction tools">
        <button
          type="button"
          onClick={() => dispatch(setActiveTool(TOOL_MODES.SELECT))}
          className={`${styles.toolBtn} ${
            activeTool === TOOL_MODES.SELECT ? styles.toolBtnActive : ''
          }`}
          title="Select & Inspect Features"
        >
          <MousePointer size={15} />
          <span>Select</span>
        </button>

        <span className={styles.toolDivider} aria-hidden="true" />

        <button
          type="button"
          onClick={() => dispatch(setActiveTool(TOOL_MODES.DRAW_POINT))}
          className={`${styles.toolBtn} ${
            activeTool === TOOL_MODES.DRAW_POINT ? styles.toolBtnActive : ''
          }`}
          title="Add Point to active layer"
        >
          <MapPinPlus size={15} />
          <span>Point</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch(setActiveTool(TOOL_MODES.DRAW_LINE))}
          className={`${styles.toolBtn} ${
            activeTool === TOOL_MODES.DRAW_LINE ? styles.toolBtnActive : ''
          }`}
          title="Draw LineString in active layer"
        >
          <Spline size={15} />
          <span>Line</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch(setActiveTool(TOOL_MODES.DRAW_POLYGON))}
          className={`${styles.toolBtn} ${
            activeTool === TOOL_MODES.DRAW_POLYGON ? styles.toolBtnActive : ''
          }`}
          title="Draw Polygon in active layer"
        >
          <Pentagon size={15} />
          <span>Polygon</span>
        </button>

        <span className={styles.toolDivider} aria-hidden="true" />

        <button
          type="button"
          onClick={() => dispatch(setActiveTool(TOOL_MODES.MEASURE_DISTANCE))}
          className={`${styles.toolBtn} ${
            activeTool === TOOL_MODES.MEASURE_DISTANCE ? styles.toolBtnMeasure : ''
          }`}
          title="Measure Distance (Turf.js)"
        >
          <Ruler size={15} />
          <span>Distance</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch(setActiveTool(TOOL_MODES.MEASURE_AREA))}
          className={`${styles.toolBtn} ${
            activeTool === TOOL_MODES.MEASURE_AREA ? styles.toolBtnMeasure : ''
          }`}
          title="Measure Polygon Area (Turf.js)"
        >
          <Square size={15} />
          <span>Area</span>
        </button>
      </div>

      {isDrawing && (
        <div className={styles.drawPanel}>
          {!targetLayer ? (
            <div className={styles.noLayerNotice}>
              <span>No layer available.</span>
              <button
                type="button"
                onClick={() =>
                  dispatch(createEmptyLayer({ name: 'Custom Layer 1' }))
                }
                className={styles.quickCreateBtn}
              >
                <Plus size={13} />
                <span>Create Layer</span>
              </button>
            </div>
          ) : (
            <>
              <div className={styles.drawRow}>
                <label className={styles.fieldLabel}>
                  <span>Target Layer</span>
                  <select
                    value={targetLayer.id}
                    onChange={(e) => dispatch(setActiveLayer(e.target.value))}
                    className={styles.layerSelect}
                  >
                    {layers.map((layer) => (
                      <option key={layer.id} value={layer.id}>
                        {layer.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.fieldLabel}>
                  <span>Feature Name</span>
                  <input
                    type="text"
                    value={draftFeatureName}
                    onChange={(e) => dispatch(setDraftFeatureName(e.target.value))}
                    placeholder="Optional name..."
                    className={styles.nameInput}
                  />
                </label>
              </div>

              {activeTool === TOOL_MODES.DRAW_POINT ? (
                <div className={styles.drawHint}>
                  Click anywhere on the map to add a point to{' '}
                  <strong>{targetLayer.name}</strong>.
                </div>
              ) : (
                <div className={styles.drawFooter}>
                  <div className={styles.readoutMeta}>
                    <span className={styles.readoutLabel}>
                      {activeTool === TOOL_MODES.DRAW_LINE
                        ? 'Draft Length'
                        : 'Draft Area'}
                    </span>
                    <span className={`${styles.drawValue} mono`}>{readout}</span>
                  </div>

                  <div className={styles.readoutActions}>
                    <span className={`${styles.pointCount} mono`}>
                      {measurePoints.length} {measurePoints.length === 1 ? 'pt' : 'pts'}
                    </span>
                    <button
                      type="button"
                      onClick={() => dispatch(undoMeasurePoint())}
                      disabled={measurePoints.length === 0}
                      className={styles.iconAction}
                      title="Undo last vertex"
                      aria-label="Undo last vertex"
                    >
                      <Undo2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => dispatch(clearMeasurePoints())}
                      disabled={measurePoints.length === 0}
                      className={styles.iconAction}
                      title="Clear draft"
                      aria-label="Clear draft"
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveDrawnFeature}
                      disabled={!canFinishLine && !canFinishPolygon}
                      className={styles.saveBtn}
                      title="Save feature to layer (or double-click map)"
                    >
                      <Check size={14} />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {isMeasuring && (
        <div className={styles.readoutPanel}>
          <div className={styles.readoutMeta}>
            <span className={styles.readoutLabel}>
              {activeTool === TOOL_MODES.MEASURE_DISTANCE ? 'Distance' : 'Polygon Area'}
            </span>
            <span className={`${styles.readoutValue} mono`}>{readout}</span>
          </div>

          <div className={styles.readoutActions}>
            <span className={`${styles.pointCount} mono`}>
              {measurePoints.length} {measurePoints.length === 1 ? 'pt' : 'pts'}
            </span>
            <button
              type="button"
              onClick={() => dispatch(undoMeasurePoint())}
              disabled={measurePoints.length === 0}
              className={styles.iconAction}
              title="Undo last point"
              aria-label="Undo last measurement point"
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              onClick={() => dispatch(clearMeasurePoints())}
              disabled={measurePoints.length === 0}
              className={styles.iconAction}
              title="Clear measurement"
              aria-label="Clear measurement"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
