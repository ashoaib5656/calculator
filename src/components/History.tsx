import styles from "./History.module.css";
import { HistoryEntry } from "../hooks/useCalculator";

interface HistoryProps {
  entries: HistoryEntry[];
  onClear: () => void;
  onSelect: (val: string) => void;
  onClose: () => void;
}

const History = ({ entries, onClear, onSelect, onClose }: HistoryProps) => {
  return (
    <div className={styles.panel} role="dialog" aria-label="Calculation history">
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>History</span>
        <div className={styles.panelActions}>
          {entries.length > 0 && (
            <button className={styles.clearBtn} onClick={onClear} aria-label="Clear history">
              Clear
            </button>
          )}
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close history">
            ✕
          </button>
        </div>
      </div>

      <div className={styles.list}>
        {entries.length === 0 ? (
          <p className={styles.empty}>No history yet</p>
        ) : (
          entries.map((entry) => (
            <button
              key={entry.timestamp}
              className={styles.entry}
              onClick={() => { onSelect(entry.result.replace(/,/g, "")); onClose(); }}
              aria-label={`${entry.expression} = ${entry.result}`}
            >
              <span className={styles.entryExpr}>{entry.expression}</span>
              <span className={styles.entryResult}>= {entry.result}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default History;
