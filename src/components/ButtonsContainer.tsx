/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useCallback } from "react";
import styles from "./ButtonsContainer.module.css";
import { BUTTON_LAYOUT, ButtonConfig } from "../hooks/useCalculator";

interface ButtonsContainerProps {
  handleButton: (value: string) => void;
  activeKey: string | null;
}

/** Create a CSS ripple at click position */
function createRipple(e: React.MouseEvent<HTMLButtonElement>) {
  const btn = e.currentTarget;
  const existing = btn.querySelector(`.${styles.ripple}`);
  if (existing) existing.remove();

  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.6;
  const x = e.clientX - rect.left - size / 2;
  const y = e.clientY - rect.top  - size / 2;

  const ripple = document.createElement("span");
  ripple.className = styles.ripple;
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
  btn.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
}

/** Map button value → keyboard key for active highlight */
const VALUE_TO_KEY: Record<string, string> = {
  "0":"0","1":"1","2":"2","3":"3","4":"4",
  "5":"5","6":"6","7":"7","8":"8","9":"9",
  "+":"+","-":"-","*":"*","/":"/",
  ".":".","=":"=","AC":"AC","%":"%","±":"±",
};

const ButtonsContainer = ({ handleButton, activeKey }: ButtonsContainerProps) => {
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Flash button when keyboard key is pressed
  useEffect(() => {
    if (!activeKey) return;
    // Map the key to a button value
    const keyToValue: Record<string, string> = {
      "*": "*", "/": "/",
      "Enter": "=", "=": "=",
      "Escape": "AC", "Delete": "AC",
    };
    const target = keyToValue[activeKey] ?? activeKey;
    const btn = btnRefs.current[target];
    if (btn) {
      btn.classList.add(styles.keyPressed);
      const t = setTimeout(() => btn.classList.remove(styles.keyPressed), 140);
      return () => clearTimeout(t);
    }
  }, [activeKey]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>, value: string) => {
      createRipple(e);
      handleButton(value);
    },
    [handleButton]
  );

  return (
    <div
      className={styles.buttonsContainer}
      role="group"
      aria-label="Calculator buttons"
    >
      {BUTTON_LAYOUT.map((btn: ButtonConfig) => (
        <button
          key={btn.value + btn.label}
          ref={el => { btnRefs.current[btn.value] = el; }}
          className={`${styles.btn} ${styles[`btn_${btn.type}` as any]} ${
            btn.wide ? styles.btn_wide : ""
          }`}
          onClick={(e) => handleClick(e, btn.value)}
          aria-label={btn.ariaLabel}
        >
          <span className={styles.btnLabel}>{btn.label}</span>
        </button>
      ))}
    </div>
  );
};

export default ButtonsContainer;
