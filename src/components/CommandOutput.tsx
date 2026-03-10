"use client";

import { useState } from "react";
import { GeneratedCommand, PartKind } from "@/lib/types";

const KIND_CLASS: Record<PartKind, string> = {
  cmd:    "text-[#00D692]",
  flag:   "text-[#60a5fa]",
  value:  "text-[#e5e7eb]",
  input:  "text-[#facc15]",
  output: "text-[#34d399]",
  filter: "text-[#fb923c]",
};

interface Props {
  command: GeneratedCommand;
}

export default function CommandOutput({ command }: Props) {
  const [copied, setCopied] = useState(false);
  const [showExplain, setShowExplain] = useState(true);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(command.raw);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-[#333333] rounded-lg bg-[#0a0a0a] overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#333333]">
        <div className="flex items-center gap-4">
          <span className="text-[10px] uppercase tracking-widest text-[#999999]">Generated Command</span>
          {/* Legend */}
          <div className="hidden sm:flex items-center gap-3 text-[9px] tracking-wider">
            <span className="text-[#60a5fa]">● flags</span>
            <span className="text-[#facc15]">● input</span>
            <span className="text-[#34d399]">● output</span>
            <span className="text-[#fb923c]">● filters</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowExplain(!showExplain)}
            className="text-[10px] uppercase tracking-wider text-[#999999] hover:text-white transition-colors px-2 py-1 border border-[#333333] rounded"
          >
            {showExplain ? "Hide" : "Explain"}
          </button>
          <button
            onClick={handleCopy}
            className={`text-[10px] uppercase tracking-wider px-3 py-1 rounded border transition-all duration-150 ${
              copied
                ? "border-[#00D692] text-[#00D692] bg-[#00D692]/10"
                : "border-[#333333] text-[#999999] hover:border-[#444] hover:text-white"
            }`}
          >
            {copied ? "✓ Copied!" : "Copy"}
          </button>
        </div>
      </div>

      {/* Command */}
      <div className="px-5 py-5 overflow-x-auto">
        <pre className="text-sm leading-relaxed whitespace-pre-wrap break-all">
          {command.parts.map((part, i) => (
            <span
              key={i}
              className={`${KIND_CLASS[part.kind]} ${part.tip ? "cursor-help underline decoration-dotted decoration-[#444]" : ""}`}
              title={part.tip}
            >
              {part.text}
            </span>
          ))}
        </pre>
      </div>

      {/* Explanations */}
      {showExplain && command.explanations.length > 0 && (
        <div className="border-t border-[#333333] px-5 py-4">
          <div className="text-[10px] uppercase tracking-widest text-[#999999] mb-3">What each flag does</div>
          <div className="space-y-2">
            {command.explanations.map((e, i) => (
              <div key={i} className="grid grid-cols-[auto_1fr] gap-4 items-start">
                <code className="text-[#60a5fa] text-xs whitespace-nowrap bg-[#111] px-2 py-0.5 rounded">{e.flag}</code>
                <span className="text-xs text-[#aaa] leading-relaxed">{e.meaning}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
