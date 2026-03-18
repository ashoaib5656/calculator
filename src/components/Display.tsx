import { useEffect, useRef } from "react";
import styles from "./Display.module.css";

interface DisplayProps {
  expression: string;
  result: string;
  isError: boolean;
}

/** Dynamically shrink font based on string length */
function getResultFontSize(val: string): string {
  const len = val.replace(/[,. ]/g, "").length;
  if (len <= 7)  return "clamp(36px, 9vw, 48px)";
  if (len <= 11) return "clamp(26px, 7vw, 34px)";
  if (len <= 15) return "clamp(20px, 5vw, 26px)";
  return "clamp(16px, 4vw, 20px)";
}

const Display = ({ expression, result, isError }: DisplayProps) => {
  const exprRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (exprRef.current) {
      exprRef.current.scrollLeft = exprRef.current.scrollWidth;
    }
  }, [expression]);

  return (
    <div
      className={styles.displayWrapper}
      aria-live="polite"
      aria-atomic="true"
    >
      {/* Expression row */}
      <div
        className={styles.expression}
        ref={exprRef}
        aria-label="Expression"
      >
        {expression || <span className={styles.placeholder}>0</span>}
      </div>

      {/* Result row — dynamic font size */}
      <div
        className={`${styles.result} ${isError ? styles.error : ""}`}
        style={{ fontSize: getResultFontSize(result) }}
        aria-label={isError ? "Error" : `Result: ${result}`}
      >
        {result}
      </div>

      {/* Live preview label */}
      {expression && !isError && result !== "0" && (
        <div className={styles.previewLabel} aria-hidden="true">
          = {result}
        </div>
      )}
    </div>
  );
};

export default Display;
