import { useEffect, useState } from "react";

const KEYS = ["C", "⌫", "±", "√", "7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "%", "+", "="];

const KEY_LABELS: Record<string, string> = {
  C: "Clear",
  "⌫": "Backspace",
  "±": "Toggle sign",
  "√": "Square root",
  "÷": "Divide",
  "×": "Multiply",
  "−": "Subtract",
  "+": "Add",
  "%": "Percent",
  "=": "Equals",
  ".": "Decimal point",
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function Calculator() {
  const [d, setD] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [nw, setNw] = useState(true);
  const fmt = (x: number): string => (isFinite(x) ? String(parseFloat(x.toPrecision(12))) : "Error");
  const calc = (a: number, b: number, o: string): number => (o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : a / b);
  const press = (k: string) => {
    if (/^[0-9]$/.test(k) || k === ".") {
      if (nw || d === "Error") {
        setD(k === "." ? "0." : k);
        setNw(false);
      } else {
        if (k === "." && d.includes(".")) return;
        setD(d === "0" && k !== "." ? k : d + k);
      }
      return;
    }
    const v = parseFloat(d);
    if (k === "C") {
      setD("0");
      setAcc(null);
      setOp(null);
      setNw(true);
      return;
    }
    if (k === "⌫") {
      if (nw || d === "Error") return;
      const next = d.length <= 1 || (d.length === 2 && d.startsWith("-")) ? "0" : d.slice(0, -1);
      setD(next);
      if (next === "0") setNw(true);
      return;
    }
    if (k === "±") {
      if (d === "Error") return;
      setD(fmt(-v));
      setNw(false);
      return;
    }
    if (k === "√") {
      setD(v < 0 ? "Error" : fmt(Math.sqrt(v)));
      setNw(false);
      return;
    }
    if (k === "%") {
      setD(fmt(v / 100));
      setNw(false);
      return;
    }
    if (k === "=") {
      if (acc === null || !op) return;
      setD(fmt(calc(acc, v, op)));
      setAcc(null);
      setOp(null);
      setNw(true);
      return;
    }
    if (acc !== null && op && !nw) {
      const r = calc(acc, v, op);
      setAcc(r);
      setD(fmt(r));
    } else setAcc(v);
    setOp(k);
    setNw(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      const map: Record<string, string> = {
        Enter: "=",
        Escape: "C",
        Backspace: "⌫",
        "/": "÷",
        "*": "×",
        "-": "−",
        "+": "+",
        "%": "%",
      };
      const k = map[e.key] ?? e.key;
      if (KEYS.includes(k) || k === "=") {
        e.preventDefault();
        press(k);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [d, acc, op, nw]);

  return (
    <div className="calc" data-testid="calculator">
      <div className="calc-d" data-testid="calc-display" aria-live="polite">
        {d}
      </div>
      <div className="calc-keys">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            className={[ "÷×−+=".includes(k) ? "op" : "", k === "=" ? "eq" : "" ].filter(Boolean).join(" ") || undefined}
            aria-label={KEY_LABELS[k]}
            onClick={() => press(k)}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
