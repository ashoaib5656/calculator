import { useState, useEffect, useCallback, useRef } from "react";

export type ButtonType = "number" | "operator" | "action" | "equals" | "decimal";

export interface ButtonConfig {
  label: string;
  value: string;
  type: ButtonType;
  ariaLabel: string;
  wide?: boolean;
}

export interface HistoryEntry {
  expression: string;
  result: string;
  timestamp: number;
}

export const BUTTON_LAYOUT: ButtonConfig[] = [
  { label: "AC", value: "AC", type: "action",   ariaLabel: "All Clear"     },
  { label: "±",  value: "±",  type: "action",   ariaLabel: "Toggle Sign"   },
  { label: "%",  value: "%",  type: "action",   ariaLabel: "Percentage"    },
  { label: "÷",  value: "/",  type: "operator", ariaLabel: "Divide"        },
  { label: "7",  value: "7",  type: "number",   ariaLabel: "Seven"         },
  { label: "8",  value: "8",  type: "number",   ariaLabel: "Eight"         },
  { label: "9",  value: "9",  type: "number",   ariaLabel: "Nine"          },
  { label: "×",  value: "*",  type: "operator", ariaLabel: "Multiply"      },
  { label: "4",  value: "4",  type: "number",   ariaLabel: "Four"          },
  { label: "5",  value: "5",  type: "number",   ariaLabel: "Five"          },
  { label: "6",  value: "6",  type: "number",   ariaLabel: "Six"           },
  { label: "−",  value: "-",  type: "operator", ariaLabel: "Subtract"      },
  { label: "1",  value: "1",  type: "number",   ariaLabel: "One"           },
  { label: "2",  value: "2",  type: "number",   ariaLabel: "Two"           },
  { label: "3",  value: "3",  type: "number",   ariaLabel: "Three"         },
  { label: "+",  value: "+",  type: "operator", ariaLabel: "Add"           },
  { label: "0",  value: "0",  type: "number",   ariaLabel: "Zero", wide: true },
  { label: ".",  value: ".",  type: "decimal",  ariaLabel: "Decimal Point" },
  { label: "=",  value: "=",  type: "equals",   ariaLabel: "Equals"        },
];

const OPERATORS = new Set(["+", "-", "*", "/"]);
const MAX_HISTORY = 20;

/** Safe expression evaluator — no eval(), sanitized input only */
function safeEval(expr: string): string {
  if (!expr || expr === "") return "0";
  try {
    // Sanitize: only allow digits, operators, dot, parens, whitespace
    if (!/^[\d\s+\-*/().]+$/.test(expr)) return "Error";
    // eslint-disable-next-line no-new-func
    const raw = new Function(`"use strict"; return (${expr})`)() as number;
    if (!isFinite(raw) || isNaN(raw)) return "Error";
    // Round to avoid floating-point artifacts
    const rounded = parseFloat(raw.toPrecision(12));
    // Format: use locale string for readability but keep as plain string
    return String(rounded);
  } catch {
    return "Error";
  }
}

/** Strip display symbols back to math operators for evaluation */
function toMathExpr(expr: string) {
  return expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
}

/** Convert raw math operators to display symbols */
function toDisplayExpr(expr: string) {
  return expr.replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−");
}

/** Format a result number with thousands separators if applicable */
function formatResult(val: string): string {
  if (val === "Error") return val;
  const n = parseFloat(val);
  if (isNaN(n)) return val;
  // Only format if doesn't contain exponent notation and isn't too long
  if (Math.abs(n) >= 1e15 || (String(n).includes("e"))) {
    return n.toExponential(6);
  }
  // Split on decimal
  const [intPart, decPart] = val.split(".");
  const formattedInt = parseInt(intPart, 10).toLocaleString("en-US");
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

export function useCalculator() {
  const [expression, setExpression] = useState<string>("");
  const [result, setResult]         = useState<string>("0");
  const [justEvaled, setJustEvaled] = useState<boolean>(false);
  const [isError, setIsError]       = useState<boolean>(false);
  const [activeKey, setActiveKey]   = useState<string | null>(null);
  const [history, setHistory]       = useState<HistoryEntry[]>([]);
  const activeKeyTimer              = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Flash a key as active (for keyboard events) */
  const flashKey = useCallback((val: string) => {
    if (activeKeyTimer.current) clearTimeout(activeKeyTimer.current);
    setActiveKey(val);
    activeKeyTimer.current = setTimeout(() => setActiveKey(null), 140);
  }, []);

  const clear = useCallback(() => {
    setExpression("");
    setResult("0");
    setIsError(false);
    setJustEvaled(false);
  }, []);

  const backspace = useCallback(() => {
    if (isError) { clear(); return; }
    setExpression(prev => {
      const next = prev.slice(0, -1);
      const evalNext = safeEval(toMathExpr(next));
      setResult(next === "" ? "0" : evalNext === "Error" ? "0" : evalNext);
      return next;
    });
    setJustEvaled(false);
  }, [isError, clear]);

  const calculate = useCallback(() => {
    if (!expression) return;
    const mathExpr = toMathExpr(expression);
    const res = safeEval(mathExpr);
    setResult(res);
    setIsError(res === "Error");
    if (res !== "Error") {
      // Save to history (store clean expression without display symbols)
      const entry: HistoryEntry = {
        expression: toDisplayExpr(expression),
        result: formatResult(res),
        timestamp: Date.now(),
      };
      setHistory(prev => [entry, ...prev].slice(0, MAX_HISTORY));
      setExpression(res);
    }
    setJustEvaled(true);
  }, [expression]);

  const handleInput = useCallback((value: string) => {
    switch (value) {
      case "AC": clear(); return;
      case "=":  calculate(); return;

      case "±": {
        if (isError) return;
        setExpression(prev => {
          const mathOf = toMathExpr(prev);
          const evaluated = safeEval(mathOf);
          const num = parseFloat(evaluated);
          if (isNaN(num)) return prev;
          const toggled = (-num).toString();
          setResult(toggled);
          return toggled;
        });
        setJustEvaled(false);
        return;
      }

      case "%": {
        if (isError) return;
        setExpression(prev => {
          const mathOf = toMathExpr(prev);
          const num = parseFloat(safeEval(mathOf));
          if (isNaN(num)) return prev;
          const pct = (num / 100).toString();
          setResult(pct);
          return pct;
        });
        setJustEvaled(false);
        return;
      }

      default: {
        if (isError) { clear(); }
        const isOp = OPERATORS.has(value);

        setExpression(prev => {
          // After eval, a digit starts fresh; an operator continues from result
          if (justEvaled) {
            setJustEvaled(false);
            if (!isOp) {
              const fresh = value === "." ? "0." : value;
              setResult(fresh);
              return fresh;
            }
          }

          // Replace trailing operator
          const lastChar = toMathExpr(prev).slice(-1);
          if (isOp && OPERATORS.has(lastChar)) {
            const trimmed = prev.slice(0, -1);
            const next = trimmed + toDisplayExpr(value);
            setResult(safeEval(toMathExpr(trimmed)) === "Error" ? "0" : safeEval(toMathExpr(trimmed)));
            return next;
          }

          // No multi-dot in same number segment
          if (value === ".") {
            const mathPrev = toMathExpr(prev);
            const segs = mathPrev.split(/[+\-*/]/);
            if (segs[segs.length - 1].includes(".")) return prev;
          }

          // Use display symbols for operators when appending
          const displayValue = toDisplayExpr(value);
          const next = prev + displayValue;
          const evalNext = safeEval(toMathExpr(next));
          if (evalNext !== "Error") setResult(evalNext);
          return next;
        });
      }
    }
  }, [isError, justEvaled, clear, calculate]);

  // Keyboard handler
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const map: Record<string, string> = {
        "0": "0", "1": "1", "2": "2", "3": "3", "4": "4",
        "5": "5", "6": "6", "7": "7", "8": "8", "9": "9",
        "+": "+", "-": "-", "*": "*", "/": "/",
        ".": ".", ",": ".",
        "Enter": "=", "=": "=",
        "Backspace": "__BACK__",
        "Escape": "AC", "Delete": "AC",
        "%": "%",
      };
      const action = map[e.key];
      if (!action) return;
      e.preventDefault();
      flashKey(action === "__BACK__" ? "__BACK__" : action);
      if (action === "__BACK__") backspace();
      else handleInput(action);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleInput, backspace, flashKey]);

  return {
    expression: toDisplayExpr(expression),
    rawExpression: expression,
    result: formatResult(result),
    rawResult: result,
    isError,
    activeKey,
    history,
    handleInput,
    backspace,
    clearHistory: () => setHistory([]),
  };
}
