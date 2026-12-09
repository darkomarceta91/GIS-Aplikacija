import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Layers, Plus, RotateCcw, X } from 'lucide-react';
import { createEmptyLayer, setLayers } from './layersSlice.js';
import { requestFlyTo } from '../map/mapSlice.js';
import { createSampleLayers } from '../../data/sampleLayers.js';
import GeoJsonImporter from './GeoJsonImporter.jsx';
import LayerItem from './LayerItem.jsx';
import styles from './LayerPanel.module.css';

const PRESET_COLORS = [
  '#38bdf8',
  '#22c55e',
  '#f59e0b',
  '#a78bfa',
  '#fb7185',
  '#2dd4bf',
];

export default function LayerPanel() {
  const dispatch = useDispatch();
  const layers = useSelector((state) => state.layers.items);

  const [isCreating, setIsCreating] = useState(false);
  const [newLayerName, setNewLayerName] = useState('');
  const [newLayerColor, setNewLayerColor] = useState(PRESET_COLORS[0]);

  const handleLoadSamples = () => {
    const samples = createSampleLayers();
    dispatch(setLayers(samples));
    dispatch(requestFlyTo({ center: [17.191, 44.772], zoom: 6 }));
  };

  const handleCreateLayer = (e) => {
    e.preventDefault();
    const trimmed = newLayerName.trim();
    if (!trimmed) return;

    dispatch(
      createEmptyLayer({
        name: trimmed,
        color: newLayerColor,
      })
    );
    setNewLayerName('');
    setIsCreating(false);
  };

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <Layers size={15} className={styles.headerIcon} />
          <h2>Layers</h2>
          <span className={`${styles.countText} tabular-nums`}>
            ({layers.length})
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsCreating((prev) => !prev)}
          className={styles.newLayerBtn}
          aria-expanded={isCreating}
          title="Create a new empty GIS layer"
        >
          {isCreating ? <X size={13} /> : <Plus size={13} />}
          <span>{isCreating ? 'Cancel' : 'New Layer'}</span>
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreateLayer} className={styles.createForm}>
          <input
            type="text"
            value={newLayerName}
            onChange={(e) => setNewLayerName(e.target.value)}
            placeholder="Layer name (e.g. Field Survey)..."
            className={styles.createInput}
            autoFocus
            aria-label="New layer name"
          />

          <div className={styles.createControls}>
            <div className={styles.swatchRow} role="radiogroup" aria-label="Layer color">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewLayerColor(color)}
                  className={`${styles.swatchBtn} ${
                    newLayerColor === color ? styles.swatchBtnActive : ''
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                  aria-checked={newLayerColor === color}
                  role="radio"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={!newLayerName.trim()}
              className={styles.createSubmitBtn}
            >
              Create
            </button>
          </div>
        </form>
      )}

      <GeoJsonImporter />

      <div className={styles.list}>
        {layers.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No GIS layers loaded.</p>
            <button
              type="button"
              onClick={handleLoadSamples}
              className={styles.resetBtn}
            >
              <RotateCcw size={14} />
              <span>Load Demo Layers</span>
            </button>
          </div>
        ) : (
          layers.map((layer) => <LayerItem key={layer.id} layer={layer} />)
        )}
      </div>
    </div>
  );
}
