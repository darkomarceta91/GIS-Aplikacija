import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  Download,
  X,
  ArrowUpDown,
  Table2,
} from 'lucide-react';
import {
  setActiveLayer,
  selectFeature,
} from '../layers/layersSlice.js';
import { setInspectorOpen, setTableOpen } from '../tools/toolsSlice.js';
import { requestFlyTo } from '../map/mapSlice.js';
import { computeBoundingBox } from '../../utils/geojsonUtils.js';
import { exportGeoJsonFile } from '../../utils/fileExport.js';
import styles from './AttributeTable.module.css';

export default function AttributeTable() {
  const dispatch = useDispatch();
  const layers = useSelector((state) => state.layers.items);
  const activeLayerId = useSelector((state) => state.layers.activeLayerId);
  const selectedFeature = useSelector((state) => state.layers.selectedFeature);

  const [filterText, setFilterText] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const activeLayer =
    layers.find((l) => l.id === activeLayerId) || layers[0] || null;

  const columns = useMemo(() => {
    if (!activeLayer?.geojson?.features?.length) return [];
    const colSet = new Set();
    activeLayer.geojson.features.forEach((feature) => {
      Object.keys(feature.properties || {}).forEach((key) => {
        if (key !== '__geoId') colSet.add(key);
      });
    });
    return Array.from(colSet);
  }, [activeLayer]);

  const rows = useMemo(() => {
    if (!activeLayer?.geojson?.features?.length) return [];

    const query = filterText.trim().toLowerCase();
    let filtered = activeLayer.geojson.features;

    if (query) {
      filtered = filtered.filter((feature) => {
        const geomMatch = feature.geometry?.type
          ?.toLowerCase()
          .includes(query);
        if (geomMatch) return true;

        return Object.entries(feature.properties || {}).some(
          ([key, val]) =>
            key !== '__geoId' && String(val ?? '').toLowerCase().includes(query)
        );
      });
    }

    if (sortConfig.key) {
      const { key, direction } = sortConfig;
      filtered = [...filtered].sort((a, b) => {
        const valA =
          key === '__geometry' ? a.geometry?.type : a.properties?.[key];
        const valB =
          key === '__geometry' ? b.geometry?.type : b.properties?.[key];

        if (valA === valB) return 0;
        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;

        if (typeof valA === 'number' && typeof valB === 'number') {
          return direction === 'asc' ? valA - valB : valB - valA;
        }

        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();
        return direction === 'asc'
          ? strA.localeCompare(strB)
          : strB.localeCompare(strA);
      });
    }

    return filtered;
  }, [activeLayer, filterText, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return { key, direction: 'asc' };
    });
  };

  const handleRowClick = (feature) => {
    if (!activeLayer) return;
    dispatch(
      selectFeature({
        layerId: activeLayer.id,
        layerName: activeLayer.name,
        geoId: feature.properties?.__geoId,
        feature,
      })
    );
    dispatch(setInspectorOpen(true));

    const bbox = computeBoundingBox(feature);
    if (bbox) {
      dispatch(requestFlyTo({ bbox, zoom: 11 }));
    }
  };

  if (!activeLayer) {
    return (
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <div className={styles.titleWrap}>
            <Table2 size={15} className={styles.icon} />
            <h2>Attribute Table</h2>
          </div>
          <button
            type="button"
            onClick={() => dispatch(setTableOpen(false))}
            className={styles.closeBtn}
            aria-label="Close attribute table"
          >
            <X size={15} />
          </button>
        </div>
        <div className={styles.emptyState}>
          No layers available. Import a GeoJSON layer to inspect its attributes.
        </div>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <div className={styles.toolbar}>
        <div className={styles.leftControls}>
          <div className={styles.titleWrap}>
            <Table2 size={15} className={styles.icon} />
            <h2>Attribute Table</h2>
          </div>

          <select
            value={activeLayer.id}
            onChange={(e) => {
              dispatch(setActiveLayer(e.target.value));
              setSortConfig({ key: null, direction: 'asc' });
            }}
            className={styles.layerSelect}
            aria-label="Select layer for attribute table"
          >
            {layers.map((layer) => (
              <option key={layer.id} value={layer.id}>
                {layer.name} ({layer.featureCount})
              </option>
            ))}
          </select>

          <div className={styles.searchWrap}>
            <Search size={13} className={styles.searchIcon} />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter rows..."
              className={styles.searchInput}
              aria-label="Filter attribute rows"
            />
          </div>
        </div>

        <div className={styles.rightControls}>
          <span className={`${styles.rowCount} tabular-nums`}>
            {rows.length} of {activeLayer.featureCount} rows
          </span>

          <button
            type="button"
            onClick={() => exportGeoJsonFile(activeLayer.geojson, activeLayer.name)}
            className={styles.exportBtn}
            title="Export active layer as GeoJSON"
          >
            <Download size={13} />
            <span>Export GeoJSON</span>
          </button>

          <button
            type="button"
            onClick={() => dispatch(setTableOpen(false))}
            className={styles.closeBtn}
            aria-label="Close attribute table"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>
                <button
                  type="button"
                  onClick={() => handleSort('__geometry')}
                  className={styles.sortBtn}
                >
                  <span>Geometry</span>
                  <ArrowUpDown size={11} />
                </button>
              </th>
              {columns.map((col) => (
                <th key={col}>
                  <button
                    type="button"
                    onClick={() => handleSort(col)}
                    className={styles.sortBtn}
                  >
                    <span>{col}</span>
                    <ArrowUpDown size={11} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className={styles.noMatches}>
                  {activeLayer.featureCount === 0
                    ? 'This layer has no features yet. Use the Point, Line, or Polygon tools on the map to add geometry.'
                    : 'No matching features found.'}
                </td>
              </tr>
            ) : (
              rows.map((feature) => {
                const geoId = feature.properties?.__geoId;
                const isSelected = selectedFeature?.geoId === geoId;

                return (
                  <tr
                    key={geoId}
                    onClick={() => handleRowClick(feature)}
                    className={isSelected ? styles.rowSelected : ''}
                  >
                    <td className={styles.geomCell}>
                      {feature.geometry?.type || '—'}
                    </td>
                    {columns.map((col) => {
                      const val = feature.properties?.[col];
                      const isNumeric = typeof val === 'number';
                      return (
                        <td
                          key={col}
                          className={isNumeric ? `${styles.numCell} tabular-nums` : ''}
                        >
                          {val === null || val === undefined
                            ? '—'
                            : isNumeric
                              ? val.toLocaleString()
                              : String(val)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
