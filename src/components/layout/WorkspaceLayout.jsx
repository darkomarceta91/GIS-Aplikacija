import { useSelector } from 'react-redux';
import TopBar from './TopBar.jsx';
import styles from './WorkspaceLayout.module.css';

export default function WorkspaceLayout({
  sidebar,
  mapCanvas,
  inspector,
  attributeTable,
}) {
  const { sidebarOpen, inspectorOpen, tableOpen } = useSelector(
    (state) => state.tools.panels
  );

  return (
    <div className={styles.shell}>
      <TopBar showPanelControls />

      <div className={styles.body}>
        {sidebarOpen && (
          <aside className={styles.sidebar} aria-label="Layers and tools">
            {sidebar}
          </aside>
        )}

        <div className={styles.centerColumn}>
          <main className={styles.mapArea}>{mapCanvas}</main>

          {tableOpen && (
            <section
              className={styles.bottomPanel}
              aria-label="Attribute table"
            >
              {attributeTable}
            </section>
          )}
        </div>

        {inspectorOpen && (
          <aside className={styles.inspector} aria-label="Feature inspector">
            {inspector}
          </aside>
        )}
      </div>
    </div>
  );
}
