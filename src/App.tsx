import { useCallback, useState } from "react";
import styles from "./App.module.css";
import ButtonsContainer from "./components/ButtonsContainer";
import Display from "./components/Display";
import History from "./components/History";
import { useCalculator } from "./hooks/useCalculator";

function App() {
  const {
    expression,
    result,
    isError,
    activeKey,
    history,
    handleInput,
    backspace,
    clearHistory,
  } = useCalculator();

  const [showHistory, setShowHistory] = useState(false);

  const onButtonClick = useCallback(
    (value: string) => {
      if (value === "__BACK__") backspace();
      else handleInput(value);
    },
    [handleInput, backspace]
  );

  return (
    <div className={styles.appWrapper}>
      {/* Ambient background orbs */}
      <div className={styles.orb1} aria-hidden="true" />
      <div className={styles.orb2} aria-hidden="true" />
      <div className={styles.orb3} aria-hidden="true" />

      <div className={styles.calculator} role="application" aria-label="Premium Calculator">
        {/* ── Header ── */}
        <header className={styles.header}>
          <span className={styles.brand}>CALC</span>
          <div className={styles.headerActions}>
            <button
              className={`${styles.iconBtn} ${showHistory ? styles.iconBtnActive : ""}`}
              onClick={() => setShowHistory(p => !p)}
              aria-label="Toggle history"
              title="History"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </button>
            <button
              className={styles.iconBtn}
              onClick={backspace}
              aria-label="Backspace"
              title="Backspace (⌫)"
            >
              ⌫
            </button>
          </div>
        </header>

        {/* ── History Panel ── */}
        {showHistory && (
          <History
            entries={history}
            onClear={clearHistory}
            onSelect={(val) => handleInput(val)}
            onClose={() => setShowHistory(false)}
          />
        )}

        {/* ── Display ── */}
        <Display expression={expression} result={result} isError={isError} />

        {/* ── Buttons ── */}
        <ButtonsContainer handleButton={onButtonClick} activeKey={activeKey} />
      </div>
    </div>
  );
}

export default App;
