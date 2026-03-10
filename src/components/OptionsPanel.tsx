"use client";

import { Preset, Values, AnyOpt, SelectOpt, SliderOpt, ToggleOpt, TimestampOpt } from "@/lib/types";

// ── Individual controls ──────────────────────────────────────────────────────

function SelectControl({ opt, value, onChange }: { opt: SelectOpt; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {opt.choices.map((c) => (
        <button
          key={c.value}
          onClick={() => onChange(c.value)}
          title={c.description}
          className={`px-3 py-1.5 text-xs rounded-full border transition-all duration-100 ${
            value === c.value
              ? "border-[#00D692] bg-[#00D692]/10 text-[#00D692]"
              : "border-[#2a2a2a] text-[#999] hover:border-[#555] hover:text-white"
          }`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

function SliderControl({ opt, value, onChange }: { opt: SliderOpt; value: number; onChange: (v: number) => void }) {
  const safeValue = typeof value === "number" ? value : opt.default;
  const label = opt.formatValue ? opt.formatValue(safeValue) : `${safeValue}${opt.unit ?? ""}`;
  const pct = ((safeValue - opt.min) / (opt.max - opt.min)) * 100;
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-[#777]">
          {opt.min}{opt.unit}
        </span>
        <span className="text-xs text-[#00D692] font-bold">{label}</span>
        <span className="text-xs text-[#777]">
          {opt.max}{opt.unit}
        </span>
      </div>
      <div className="relative">
        <div className="absolute top-1/2 -translate-y-1/2 left-0 h-1 rounded-full bg-[#00D692]/40 pointer-events-none" style={{ width: `${pct}%` }} />
        <input
          type="range"
          min={opt.min} max={opt.max} step={opt.step}
          value={safeValue}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
    </div>
  );
}

function ToggleControl({ opt, value, onChange }: { opt: ToggleOpt; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="flex items-center gap-3 text-left w-full"
    >
      <div className={`relative w-10 h-5 rounded-full transition-colors duration-200 flex-shrink-0 ${value ? "bg-[#00D692]" : "bg-[#2a2a2a]"}`}>
        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${value ? "translate-x-5" : "translate-x-0.5"}`} />
      </div>
      <span className={`text-xs ${value ? "text-[#00D692]" : "text-[#999]"}`}>
        {value ? (opt.onLabel ?? "On") : (opt.offLabel ?? "Off")}
      </span>
    </button>
  );
}

function TimestampControl({ opt, value, onChange }: { opt: TimestampOpt; value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="00:00:00"
      className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded px-3 py-2 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#00D692] transition-colors"
    />
  );
}

function AnyControl({ opt, value, onChange }: { opt: AnyOpt; value: string | number | boolean; onChange: (v: string | number | boolean) => void }) {
  switch (opt.kind) {
    case "select":    return <SelectControl    opt={opt} value={value as string}  onChange={onChange as (v: string) => void} />;
    case "slider":    return <SliderControl    opt={opt} value={value as number}  onChange={onChange as (v: number) => void} />;
    case "toggle":    return <ToggleControl    opt={opt} value={value as boolean} onChange={onChange as (v: boolean) => void} />;
    case "timestamp": return <TimestampControl opt={opt} value={value as string}  onChange={onChange as (v: string) => void} />;
  }
}

// ── Main panel ───────────────────────────────────────────────────────────────
interface Props {
  preset: Preset;
  values: Values;
  inputFile: string;
  outputFile: string;
  onValueChange: (id: string, value: string | number | boolean) => void;
  onInputChange: (v: string) => void;
  onOutputChange: (v: string) => void;
}

export default function OptionsPanel({ preset, values, inputFile, outputFile, onValueChange, onInputChange, onOutputChange }: Props) {
  const visibleOpts = preset.opts.filter((opt) =>
    opt.visibleWhen === undefined || opt.visibleWhen(values)
  );

  return (
    <div className="border border-[#2a2a2a] rounded-lg bg-[#0d0d0d] p-6">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-2xl">{preset.emoji}</span>
        <div>
          <div className="text-sm font-bold text-white">{preset.label}</div>
          <div className="text-xs text-[#888]">{preset.tagline}</div>
        </div>
      </div>

      {/* File inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 pb-6 border-b border-[#1e1e1e]">
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-[#888] mb-2">Input file</label>
          <input
            type="text"
            value={inputFile}
            onChange={(e) => onInputChange(e.target.value)}
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded px-3 py-2 text-sm text-[#facc15] placeholder-[#444] focus:outline-none focus:border-[#555] transition-colors"
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-[#888] mb-2">Output file</label>
          <input
            type="text"
            value={outputFile}
            onChange={(e) => onOutputChange(e.target.value)}
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded px-3 py-2 text-sm text-[#34d399] placeholder-[#444] focus:outline-none focus:border-[#555] transition-colors"
          />
        </div>
      </div>

      {/* Options grid */}
      {visibleOpts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {visibleOpts.map((opt) => (
            <div key={opt.id}>
              <label className="block text-[10px] uppercase tracking-widest text-[#888] mb-1">{opt.label}</label>
              {opt.hint && <p className="text-[10px] text-[#777] mb-2 leading-relaxed">{opt.hint}</p>}
              <AnyControl opt={opt} value={values[opt.id] ?? opt.default} onChange={(v) => onValueChange(opt.id, v)} />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#777] italic">No options — this operation uses fixed settings.</p>
      )}
    </div>
  );
}
