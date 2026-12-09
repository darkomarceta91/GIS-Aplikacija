import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Upload, AlertCircle } from 'lucide-react';
import { addLayer, setActiveLayer } from './layersSlice.js';
import { requestFlyTo } from '../map/mapSlice.js';
import {
  createLayerObject,
  computeBoundingBox,
} from '../../utils/geojsonUtils.js';
import styles from './LayerPanel.module.css';

export default function GeoJsonImporter() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const processFile = async (file) => {
    setErrorMsg(null);
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.geojson') && !lowerName.endsWith('.json')) {
      setErrorMsg('Please select a valid .geojson or .json file.');
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const layer = createLayerObject({
        name: file.name,
        rawGeoJson: parsed,
        source: 'imported',
      });

      dispatch(addLayer(layer));
      dispatch(setActiveLayer(layer.id));

      const bbox = computeBoundingBox(layer.geojson);
      if (bbox) {
        dispatch(requestFlyTo({ bbox }));
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to parse GeoJSON file.');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <div className={styles.importerWrap}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".geojson,.json,application/geo+json,application/json"
        onChange={handleFileChange}
        className={styles.hiddenInput}
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`${styles.dropZone} ${isDragging ? styles.dropZoneActive : ''}`}
      >
        <Upload size={16} className={styles.dropIcon} />
        <span className={styles.dropText}>Import or drop GeoJSON</span>
      </button>

      {errorMsg && (
        <div className={styles.errorBanner} role="alert">
          <AlertCircle size={14} className={styles.errorIcon} />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
