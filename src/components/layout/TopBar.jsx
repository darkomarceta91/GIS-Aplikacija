import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Compass, PanelLeft, PanelRight, Table2 } from 'lucide-react';
import {
  toggleSidebar,
  toggleInspector,
  toggleTable,
} from '../../features/tools/toolsSlice.js';
import LocationSearch from '../../features/search/LocationSearch.jsx';
import styles from './TopBar.module.css';

export default function TopBar({ showPanelControls = true }) {
  const dispatch = useDispatch();
  const { sidebarOpen, inspectorOpen, tableOpen } = useSelector(
    (state) => state.tools.panels
  );

  return (
    <header className={styles.header}>
      <div className={styles.leftZone}>
        <NavLink to="/" className={styles.brand}>
          <Compass size={18} className={styles.brandIcon} />
          <span>GeoExplorer</span>
        </NavLink>

        <nav className={styles.nav} aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            Workspace
          </NavLink>
          <NavLink
            to="/guide"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            GIS Guide
          </NavLink>
        </nav>
      </div>

      <div className={styles.centerZone}>
        {showPanelControls && <LocationSearch />}
      </div>

      <div className={styles.rightZone}>
        {showPanelControls && (
          <div className={styles.panelControls} role="group" aria-label="Workspace panels">
            <button
              type="button"
              onClick={() => dispatch(toggleSidebar())}
              className={`${styles.panelButton} ${sidebarOpen ? styles.panelButtonActive : ''}`}
              aria-pressed={sidebarOpen}
              title="Toggle layers sidebar"
            >
              <PanelLeft size={16} />
              <span>Layers</span>
            </button>
            <button
              type="button"
              onClick={() => dispatch(toggleInspector())}
              className={`${styles.panelButton} ${inspectorOpen ? styles.panelButtonActive : ''}`}
              aria-pressed={inspectorOpen}
              title="Toggle feature inspector"
            >
              <PanelRight size={16} />
              <span>Inspector</span>
            </button>
            <button
              type="button"
              onClick={() => dispatch(toggleTable())}
              className={`${styles.panelButton} ${tableOpen ? styles.panelButtonActive : ''}`}
              aria-pressed={tableOpen}
              title="Toggle attribute table"
            >
              <Table2 size={16} />
              <span>Table</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
