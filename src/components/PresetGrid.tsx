"use client";

import { Preset } from "@/lib/types";
import { PRESETS } from "@/lib/presets";

const CATEGORY_COLORS: Record<string, string> = {
  convert:  "text-blue-400",
  optimize: "text-orange-400",
  edit:     "text-purple-400",
  extract:  "text-emerald-400",
};

interface Props {
  selectedId: string | null;
  onSelect: (preset: Preset) => void;
}

export default function PresetGrid({ selectedId, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {PRESETS.map((preset) => {
        const isSelected = preset.id === selectedId;
        return (
          <button
            key={preset.id}
            onClick={() => onSelect(preset)}
            className={`
              text-left p-4 rounded-lg border transition-all duration-150 cursor-pointer
              ${isSelected
                ? "border-[#00D692] bg-[#00D692]/8 shadow-[0_0_20px_rgba(0,214,146,0.08)]"
                : "border-[#2a2a2a] bg-[#111] hover:border-[#444] hover:bg-[#161616]"
              }
            `}
          >
            <div className="text-2xl mb-2">{preset.emoji}</div>
            <div className={`text-xs font-bold tracking-wider mb-1 ${isSelected ? "text-[#00D692]" : "text-white"}`}>
              {preset.label}
            </div>
            <div className="text-[10px] text-[#888] leading-relaxed">{preset.tagline}</div>
            <div className={`text-[9px] uppercase tracking-widest mt-2 ${CATEGORY_COLORS[preset.category]}`}>
              {preset.category}
            </div>
          </button>
        );
      })}
    </div>
  );
}
