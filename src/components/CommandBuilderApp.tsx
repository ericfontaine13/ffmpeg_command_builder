"use client";

import { useState } from "react";
import { Preset, Values, GeneratedCommand } from "@/lib/types";
import Navbar from "./Navbar";
import PresetGrid from "./PresetGrid";
import OptionsPanel from "./OptionsPanel";
import CommandOutput from "./CommandOutput";

function initValues(preset: Preset): Values {
  const v: Values = {};
  for (const opt of preset.opts) {
    v[opt.id] = opt.default;
  }
  return v;
}

export default function CommandBuilderApp() {
  const [selectedPreset, setSelectedPreset] = useState<Preset | null>(null);
  const [values, setValues]     = useState<Values>({});
  const [inputFile, setInputFile]   = useState("input.mp4");
  const [outputFile, setOutputFile] = useState("output.mp4");

  // When a value changes — re-suggest output name
  const handleValueChange = (id: string, value: string | number | boolean) => {
    setValues((prev) => {
      const next = { ...prev, [id]: value };
      if (selectedPreset) setOutputFile(selectedPreset.suggestOutput(next));
      return next;
    });
  };

  // Initialize everything synchronously on preset select — avoids uncontrolled→controlled flicker
  const handleSelectPreset = (preset: Preset) => {
    const defaults = initValues(preset);
    setSelectedPreset(preset);
    setValues(defaults);
    setInputFile(`input.${preset.defaultInputExt}`);
    setOutputFile(preset.suggestOutput(defaults));
    setTimeout(() => {
      document.getElementById("options-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  let command: GeneratedCommand | null = null;
  if (selectedPreset) {
    try {
      command = selectedPreset.generate(inputFile, outputFile, values);
    } catch { /* ignore partial-state errors */ }
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      <main className="max-w-[960px] mx-auto px-6 py-12 space-y-10">

        {/* ── Hero ── */}
        <section>
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Build FFmpeg commands{" "}
            <span className="text-[#00D692]">visually.</span>
          </h1>
          <h2 className="text-base font-normal" style={{ color: "#999999" }}>
            Enjoy a{" "}
            <span style={{ color: "#00D692" }}>COOL</span>{" "}
            tool to write FFmpeg command lines quickly and easily.
            <br />Pick an operation, tweak the settings, and get the exact command, ready to paste in your terminal.
          </h2>
        </section>

        {/* ── Step 1: Pick preset ── */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <span className="w-5 h-5 rounded-full border border-[#00D692] text-[#00D692] text-[10px] flex items-center justify-center font-bold flex-shrink-0">1</span>
            <span className="text-[10px] uppercase tracking-widest text-[#999999]">Choose an operation</span>
          </div>
          <PresetGrid selectedId={selectedPreset?.id ?? null} onSelect={handleSelectPreset} />
        </section>

        {/* ── Step 2: Configure ── */}
        {selectedPreset && (
          <section id="options-panel">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-5 h-5 rounded-full border border-[#00D692] text-[#00D692] text-[10px] flex items-center justify-center font-bold flex-shrink-0">2</span>
              <span className="text-[10px] uppercase tracking-widest text-[#999999]">Configure options</span>
            </div>
            <OptionsPanel
              preset={selectedPreset}
              values={values}
              inputFile={inputFile}
              outputFile={outputFile}
              onValueChange={handleValueChange}
              onInputChange={setInputFile}
              onOutputChange={setOutputFile}
            />
          </section>
        )}

        {/* ── Step 3: Command output ── */}
        {command && (
          <section>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-5 h-5 rounded-full border border-[#00D692] text-[#00D692] text-[10px] flex items-center justify-center font-bold flex-shrink-0">3</span>
              <span className="text-[10px] uppercase tracking-widest text-[#999999]">Your command</span>
            </div>
            <CommandOutput command={command} />
          </section>
        )}


      </main>

      <footer
        className="mt-20 py-8 text-center text-xs"
        style={{ borderTop: "1px solid #333333", color: "#999999" }}
      >
        ffmpeg.COOL · Made with ❤️ by the team behind{" "}
        <a
          href="https://chunkify.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors"
          style={{ color: "#00D692" }}
        >
          Chunkify
        </a>{" "}· 2026
      </footer>
    </div>
  );
}
