"use client";

import { useState } from "react";
import { evaluate } from "mathjs";
import { cn } from "@/lib/utils";

const buttons = [
  "C", "±", "%", "÷",
  "7", "8", "9", "×",
  "4", "5", "6", "-",
  "1", "2", "3", "+",
  "0", ".", "=",
];

export default function CalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");

  const handlePress = (val: string) => {
    if (val === "C") {
      setDisplay("0");
      setExpression("");
      return;
    }

    if (val === "=") {
      try {
        const safeExpr = expression
          .replace(/×/g, "*")
          .replace(/÷/g, "/")
          .concat(display);
        const res = evaluate(safeExpr);
        setDisplay(String(res));
        setExpression("");
      } catch (e) {
        setDisplay("Error");
      }
      return;
    }

    if (["+", "-", "×", "÷"].includes(val)) {
      setExpression(display + " " + val + " ");
      setDisplay("0");
      return;
    }

    if (val === "±") {
      setDisplay(display.startsWith("-") ? display.slice(1) : "-" + display);
      return;
    }

    if (val === "%") {
      setDisplay(String(parseFloat(display) / 100));
      return;
    }

    if (display === "0" && val !== ".") {
      setDisplay(val);
    } else {
      setDisplay(display + val);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black/40 text-white select-none">
      <div className="flex flex-col justify-end items-end p-6 flex-1 min-h-[120px]">
        <div className="text-white/50 text-sm h-5 mb-1 tracking-widest">{expression}</div>
        <div className="text-5xl font-light tracking-wider truncate w-full text-right">
          {display}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-[1px] bg-white/10 p-[1px]">
        {buttons.map((b) => (
          <button
            key={b}
            onClick={() => handlePress(b)}
            className={cn(
              "flex items-center justify-center text-xl h-14 bg-black/60 hover:bg-white/20 active:bg-white/30 transition-colors",
              b === "0" ? "col-span-2" : "",
              ["÷", "×", "-", "+", "="].includes(b)
                ? "bg-[#ff9f0a] hover:bg-[#ff9f0a]/80 text-white font-medium"
                : ["C", "±", "%"].includes(b)
                ? "bg-white/20 hover:bg-white/30 text-white"
                : "bg-black/60"
            )}
          >
            {b}
          </button>
        ))}
      </div>
    </div>
  );
}
