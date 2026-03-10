// ── Command token kinds (for syntax highlighting) ──────────────────────────
export type PartKind = "cmd" | "flag" | "value" | "input" | "output" | "filter";

export interface Part {
  text: string;
  kind: PartKind;
  tip?: string; // tooltip shown on hover
}

export interface FlagExplanation {
  flag: string;
  meaning: string;
}

export interface GeneratedCommand {
  parts: Part[];
  raw: string;
  explanations: FlagExplanation[];
}

// ── Option definitions ──────────────────────────────────────────────────────
export interface SelectChoice {
  value: string;
  label: string;
  description?: string;
}

interface BaseOpt {
  id: string;
  label: string;
  hint?: string;
  visibleWhen?: (values: Values) => boolean;
}

export interface SelectOpt extends BaseOpt {
  kind: "select";
  choices: SelectChoice[];
  default: string;
}

export interface SliderOpt extends BaseOpt {
  kind: "slider";
  min: number;
  max: number;
  step: number;
  default: number;
  unit?: string;
  formatValue?: (v: number) => string;
}

export interface ToggleOpt extends BaseOpt {
  kind: "toggle";
  default: boolean;
  onLabel?: string;
  offLabel?: string;
}

export interface TimestampOpt extends BaseOpt {
  kind: "timestamp";
  default: string;
}

export type AnyOpt = SelectOpt | SliderOpt | ToggleOpt | TimestampOpt;
export type Values = Record<string, string | number | boolean>;

// ── Preset ──────────────────────────────────────────────────────────────────
export interface Preset {
  id: string;
  label: string;
  emoji: string;
  tagline: string;
  category: "convert" | "optimize" | "edit" | "extract";
  opts: AnyOpt[];
  defaultInputExt: string;
  suggestOutput: (values: Values) => string;
  generate: (input: string, output: string, values: Values) => GeneratedCommand;
}
