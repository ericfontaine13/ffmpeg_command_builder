import { Preset, Part, GeneratedCommand, FlagExplanation, Values } from "./types";

// ── Helpers ─────────────────────────────────────────────────────────────────
const p = (text: string, kind: Part["kind"], tip?: string): Part => ({ text, kind, tip });

function build(parts: Part[], explanations: FlagExplanation[]): GeneratedCommand {
  return { parts, raw: parts.map((pt) => pt.text).join(""), explanations };
}

const V_CODEC: Record<string, string> = {
  copy: "copy", h264: "libx264", h265: "libx265", vp9: "libvpx-vp9", av1: "libaom-av1",
};
const A_CODEC: Record<string, string> = {
  copy: "copy", aac: "aac", mp3: "libmp3lame", opus: "libopus", flac: "flac", wav: "pcm_s16le",
};
const W_TO_LABEL: Record<string, string> = {
  "3840": "4k", "1920": "1080p", "1280": "720p", "854": "480p", "640": "360p", "480": "240p",
};

// ── Presets ──────────────────────────────────────────────────────────────────
export const PRESETS: Preset[] = [

  // 1 ── Convert ──────────────────────────────────────────────────────────────
  {
    id: "convert",
    label: "Convert Format",
    emoji: "🔄",
    tagline: "Change container, video or audio codec",
    category: "convert",
    defaultInputExt: "mp4",
    opts: [
      {
        kind: "select", id: "outputFmt", label: "Output format",
        hint: "The container that wraps all streams",
        choices: [
          { value: "mp4",  label: "MP4",  description: "Best compatibility" },
          { value: "webm", label: "WebM", description: "Open web format" },
          { value: "mkv",  label: "MKV",  description: "Flexible container" },
          { value: "mov",  label: "MOV",  description: "Apple / Final Cut" },
          { value: "avi",  label: "AVI",  description: "Legacy Windows" },
        ],
        default: "mp4",
      },
      {
        kind: "select", id: "vcodec", label: "Video codec",
        hint: "Copy avoids re-encoding — fastest option",
        choices: [
          { value: "copy", label: "Copy — no re-encode", description: "Just rewrap, instant" },
          { value: "h264", label: "H.264",  description: "Maximum compatibility" },
          { value: "h265", label: "H.265",  description: "50% smaller than H.264" },
          { value: "vp9",  label: "VP9",    description: "Open codec for WebM" },
          { value: "av1",  label: "AV1",    description: "Next-gen, slow to encode" },
        ],
        default: "copy",
      },
      {
        kind: "select", id: "acodec", label: "Audio codec",
        hint: "Copy avoids re-encoding the audio track",
        choices: [
          { value: "copy", label: "Copy — no re-encode" },
          { value: "aac",  label: "AAC" },
          { value: "mp3",  label: "MP3" },
          { value: "opus", label: "Opus" },
        ],
        default: "copy",
      },
    ],
    suggestOutput: (v) => `output.${v.outputFmt}`,
    generate: (input, output, v) => {
      const vc = V_CODEC[String(v.vcodec)];
      const ac = A_CODEC[String(v.acodec)];
      return build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          p(" -c:v", "flag", "Video codec"), p(` ${vc}`, "value"),
          p(" -c:a", "flag", "Audio codec"), p(` ${ac}`, "value"),
          p(` ${output}`, "output"),
        ],
        [
          { flag: "-i", meaning: "Input file path" },
          { flag: `-c:v ${vc}`, meaning: v.vcodec === "copy" ? "Copy video stream — no re-encoding, instant" : `Encode video with ${String(v.vcodec).toUpperCase()}` },
          { flag: `-c:a ${ac}`, meaning: v.acodec === "copy" ? "Copy audio stream — no re-encoding, instant" : `Encode audio with ${String(v.acodec).toUpperCase()}` },
        ]
      );
    },
  },

  // 2 ── Compress ─────────────────────────────────────────────────────────────
  {
    id: "compress",
    label: "Compress Video",
    emoji: "📦",
    tagline: "Reduce file size while preserving quality",
    category: "optimize",
    defaultInputExt: "mp4",
    opts: [
      {
        kind: "select", id: "codec", label: "Codec",
        hint: "H.265 gives ~50% smaller files at the same quality",
        choices: [
          { value: "h264", label: "H.264", description: "Maximum compatibility" },
          { value: "h265", label: "H.265 (HEVC)", description: "Smaller files, modern devices" },
        ],
        default: "h264",
      },
      {
        kind: "slider", id: "crf", label: "Quality (CRF)",
        hint: "Lower = better quality & larger file. 18–28 is the sweet spot.",
        min: 15, max: 35, step: 1, default: 23,
        formatValue: (v) => v <= 18 ? `${v} — Excellent` : v <= 23 ? `${v} — Good` : v <= 28 ? `${v} — Fair` : `${v} — Low`,
      },
      {
        kind: "select", id: "preset", label: "Encoding speed",
        hint: "Slower encoding = better compression at the same quality level",
        choices: [
          { value: "ultrafast", label: "Ultrafast", description: "Largest file" },
          { value: "fast",      label: "Fast" },
          { value: "medium",    label: "Medium", description: "Recommended" },
          { value: "slow",      label: "Slow",   description: "Better compression" },
          { value: "veryslow",  label: "Very Slow", description: "Best compression" },
        ],
        default: "medium",
      },
      {
        kind: "toggle", id: "keepAudio", label: "Keep audio",
        hint: "Copy audio without re-encoding (no quality loss)",
        default: true, onLabel: "Keep audio", offLabel: "Remove audio",
      },
    ],
    suggestOutput: (_v) => "output_compressed.mp4",
    generate: (input, output, v) => {
      const lib = v.codec === "h264" ? "libx264" : "libx265";
      const audioParts: Part[] = v.keepAudio
        ? [p(" -c:a", "flag", "Audio codec"), p(" copy", "value")]
        : [p(" -an", "flag", "Remove all audio streams")];
      return build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          p(" -c:v", "flag", "Video codec"), p(` ${lib}`, "value"),
          p(" -crf", "flag", "Constant Rate Factor — quality control"), p(` ${v.crf}`, "value"),
          p(" -preset", "flag", "Encoding speed vs compression tradeoff"), p(` ${v.preset}`, "value"),
          ...audioParts,
          p(` ${output}`, "output"),
        ],
        [
          { flag: `-c:v ${lib}`, meaning: `Encode with ${String(v.codec).toUpperCase()}` },
          { flag: `-crf ${v.crf}`, meaning: `Quality: ${v.crf} — lower is better quality (15=excellent, 28=low)` },
          { flag: `-preset ${v.preset}`, meaning: `Speed: ${v.preset} — slower preset = better compression ratio at the same CRF` },
          v.keepAudio
            ? { flag: "-c:a copy", meaning: "Copy audio without re-encoding" }
            : { flag: "-an", meaning: "Strip all audio tracks from output" },
        ]
      );
    },
  },

  // 3 ── Trim ─────────────────────────────────────────────────────────────────
  {
    id: "trim",
    label: "Trim / Cut",
    emoji: "✂️",
    tagline: "Cut a portion by start and end time",
    category: "edit",
    defaultInputExt: "mp4",
    opts: [
      { kind: "timestamp", id: "start", label: "Start time", hint: "Where to begin the clip (HH:MM:SS)", default: "00:00:10" },
      { kind: "timestamp", id: "end",   label: "End time",   hint: "Where to stop the clip (HH:MM:SS)", default: "00:00:30" },
      {
        kind: "toggle", id: "fast", label: "Fast mode (stream copy)",
        hint: "Fast = no re-encode (instant). Accurate = re-encodes for frame-perfect cuts.",
        default: true, onLabel: "Fast — stream copy", offLabel: "Accurate — re-encode",
      },
    ],
    suggestOutput: (_v) => "output_trimmed.mp4",
    generate: (input, output, v) => {
      if (v.fast) {
        return build(
          [
            p("ffmpeg", "cmd"),
            p(" -ss", "flag", "Seek before -i = fast seek"), p(` ${v.start}`, "value"),
            p(" -to", "flag", "Stop at timestamp"), p(` ${v.end}`, "value"),
            p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
            p(" -c", "flag", "Codec for all streams"), p(" copy", "value"),
            p(` ${output}`, "output"),
          ],
          [
            { flag: "-ss before -i", meaning: "Keyframe-accurate seek. Placed before input = very fast, but may be off by a few frames." },
            { flag: `-to ${v.end}`, meaning: "Stop encoding at this timestamp" },
            { flag: "-c copy", meaning: "Stream copy all tracks — no re-encoding, nearly instant" },
          ]
        );
      }
      return build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          p(" -ss", "flag", "Seek after -i = frame-accurate"), p(` ${v.start}`, "value"),
          p(" -to", "flag", "Stop at timestamp"), p(` ${v.end}`, "value"),
          p(" -c:v", "flag", "Re-encode video"), p(" libx264", "value"),
          p(" -c:a", "flag", "Re-encode audio"), p(" aac", "value"),
          p(` ${output}`, "output"),
        ],
        [
          { flag: "-ss after -i", meaning: "Frame-accurate seek. Decodes from the beginning — slower but pixel-perfect." },
          { flag: `-to ${v.end}`, meaning: "Stop encoding at this exact timestamp" },
          { flag: "-c:v libx264 -c:a aac", meaning: "Re-encode with H.264 + AAC to allow frame-accurate cuts" },
        ]
      );
    },
  },

  // 4 ── Resize ───────────────────────────────────────────────────────────────
  {
    id: "resize",
    label: "Resize / Scale",
    emoji: "📐",
    tagline: "Change resolution while keeping aspect ratio",
    category: "edit",
    defaultInputExt: "mp4",
    opts: [
      {
        kind: "select", id: "resolution", label: "Target resolution",
        hint: "Height is calculated automatically to preserve aspect ratio",
        choices: [
          { value: "3840", label: "4K — 3840px wide" },
          { value: "1920", label: "1080p — 1920px wide" },
          { value: "1280", label: "720p — 1280px wide" },
          { value: "854",  label: "480p — 854px wide" },
          { value: "640",  label: "360p — 640px wide" },
          { value: "480",  label: "240p — 480px wide" },
        ],
        default: "1280",
      },
      {
        kind: "select", id: "vcodec", label: "Video codec",
        choices: [
          { value: "libx264", label: "H.264", description: "Best compatibility" },
          { value: "libx265", label: "H.265 (HEVC)", description: "Smaller file" },
        ],
        default: "libx264",
      },
    ],
    suggestOutput: (v) => `output_${W_TO_LABEL[String(v.resolution)] ?? v.resolution}.mp4`,
    generate: (input, output, v) => {
      const w = String(v.resolution);
      return build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          p(" -vf", "flag", "Video filter"), p(` "scale=${w}:-2"`, "filter"),
          p(" -c:v", "flag", "Video codec"), p(` ${v.vcodec}`, "value"),
          p(" -c:a", "flag", "Audio codec"), p(" copy", "value"),
          p(` ${output}`, "output"),
        ],
        [
          { flag: `scale=${w}:-2`, meaning: `Scale width to ${w}px. -2 means height is auto-calculated (and kept divisible by 2, required for H.264)` },
          { flag: `-c:v ${v.vcodec}`, meaning: `Re-encode video with ${String(v.vcodec)}` },
          { flag: "-c:a copy", meaning: "Copy audio without re-encoding" },
        ]
      );
    },
  },

  // 5 ── Extract Audio ────────────────────────────────────────────────────────
  {
    id: "extract-audio",
    label: "Extract Audio",
    emoji: "🎵",
    tagline: "Pull the audio track as a standalone file",
    category: "extract",
    defaultInputExt: "mp4",
    opts: [
      {
        kind: "select", id: "format", label: "Audio format",
        hint: "MP3 is most compatible, FLAC is lossless, Opus is smallest",
        choices: [
          { value: "mp3",  label: "MP3",      description: "Most compatible" },
          { value: "aac",  label: "AAC",      description: "Good quality, small" },
          { value: "flac", label: "FLAC",     description: "Lossless — no quality loss" },
          { value: "wav",  label: "WAV",      description: "Uncompressed PCM" },
          { value: "opus", label: "OGG/Opus", description: "Smallest lossy format" },
        ],
        default: "mp3",
      },
      {
        kind: "select", id: "bitrate", label: "Bitrate",
        hint: "Higher bitrate = better quality & larger file",
        choices: [
          { value: "96k",  label: "96 kbps — Small" },
          { value: "128k", label: "128 kbps — Good" },
          { value: "192k", label: "192 kbps — High quality" },
          { value: "256k", label: "256 kbps — Very high" },
          { value: "320k", label: "320 kbps — Maximum" },
        ],
        default: "192k",
        visibleWhen: (v) => v.format !== "flac" && v.format !== "wav",
      },
    ],
    suggestOutput: (v) => `output_audio.${v.format === "opus" ? "ogg" : v.format}`,
    generate: (input, output, v) => {
      const fmt = String(v.format);
      const codec = A_CODEC[fmt] ?? fmt;
      const isLossless = fmt === "flac" || fmt === "wav";
      const bitrateFlag: Part[] = isLossless
        ? []
        : [p(" -b:a", "flag", "Audio bitrate"), p(` ${v.bitrate}`, "value")];
      return build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          p(" -vn", "flag", "No video — extract audio only"),
          p(" -c:a", "flag", "Audio codec"), p(` ${codec}`, "value"),
          ...bitrateFlag,
          p(` ${output}`, "output"),
        ],
        [
          { flag: "-vn", meaning: "Disable video output — extract audio track only" },
          { flag: `-c:a ${codec}`, meaning: `Encode audio as ${fmt.toUpperCase()}` },
          ...(isLossless ? [] : [{ flag: `-b:a ${v.bitrate}`, meaning: `Audio bitrate: ${v.bitrate}` }]),
        ]
      );
    },
  },

  // 6 ── Remove Audio ─────────────────────────────────────────────────────────
  {
    id: "remove-audio",
    label: "Remove Audio",
    emoji: "🔇",
    tagline: "Strip the audio — output is video only",
    category: "edit",
    defaultInputExt: "mp4",
    opts: [],
    suggestOutput: (_v) => "output_muted.mp4",
    generate: (input, output, _v) =>
      build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          p(" -an", "flag", "Remove all audio streams"),
          p(" -c:v", "flag", "Video codec"), p(" copy", "value"),
          p(` ${output}`, "output"),
        ],
        [
          { flag: "-an", meaning: "Audio none — removes all audio tracks from output" },
          { flag: "-c:v copy", meaning: "Copy video stream without re-encoding — nearly instant" },
        ]
      ),
  },

  // 7 ── GIF ──────────────────────────────────────────────────────────────────
  {
    id: "gif",
    label: "Convert to GIF",
    emoji: "🎬",
    tagline: "Turn a short clip into an animated GIF",
    category: "convert",
    defaultInputExt: "mp4",
    opts: [
      { kind: "timestamp", id: "start",    label: "Start time", hint: "Where in the video to begin the GIF", default: "00:00:00" },
      { kind: "slider",    id: "duration", label: "Duration",    hint: "Keep it short — GIFs get large fast", min: 1, max: 20, step: 1, default: 5, unit: "s" },
      { kind: "slider",    id: "fps",      label: "Frame rate",  hint: "Lower FPS = smaller file. 15fps is a good balance.", min: 5, max: 30, step: 1, default: 15, unit: "fps" },
      { kind: "slider",    id: "width",    label: "Width",       hint: "Height is scaled automatically", min: 240, max: 960, step: 40, default: 480, unit: "px" },
    ],
    suggestOutput: (_v) => "output.gif",
    generate: (input, output, v) => {
      const filter = `fps=${v.fps},scale=${v.width}:-1:flags=lanczos`;
      return build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          p(" -ss", "flag", "Start time"), p(` ${v.start}`, "value"),
          p(" -t", "flag", "Duration in seconds"), p(` ${v.duration}`, "value"),
          p(" -vf", "flag", "Video filter chain"), p(` "${filter}"`, "filter"),
          p(" -loop", "flag", "GIF loop count — 0 = infinite"), p(" 0", "value"),
          p(` ${output}`, "output"),
        ],
        [
          { flag: `-ss ${v.start}`, meaning: `Start GIF at ${v.start}` },
          { flag: `-t ${v.duration}`, meaning: `Duration: ${v.duration} second${v.duration !== 1 ? "s" : ""}` },
          { flag: `fps=${v.fps}`, meaning: `Output ${v.fps} frames per second — lower = smaller file` },
          { flag: `scale=${v.width}:-1`, meaning: `Width: ${v.width}px, height auto-calculated to preserve aspect ratio` },
          { flag: "flags=lanczos", meaning: "High-quality Lanczos resampling filter" },
          { flag: "-loop 0", meaning: "Loop the GIF infinitely (0 = infinite, -1 = no loop, N = loop N times)" },
        ]
      );
    },
  },

  // 8 ── Speed ────────────────────────────────────────────────────────────────
  {
    id: "speed",
    label: "Change Speed",
    emoji: "⏩",
    tagline: "Speed up or slow down the video",
    category: "edit",
    defaultInputExt: "mp4",
    opts: [
      {
        kind: "select", id: "speed", label: "Speed multiplier",
        hint: "Below 1× slows down, above 1× speeds up",
        choices: [
          { value: "0.25", label: "0.25× — Super slow-mo" },
          { value: "0.5",  label: "0.5× — Half speed" },
          { value: "1.5",  label: "1.5× — Slightly faster" },
          { value: "2",    label: "2× — Double speed" },
          { value: "4",    label: "4× — Time-lapse" },
        ],
        default: "2",
      },
      {
        kind: "toggle", id: "keepAudio", label: "Sync audio speed",
        hint: "Adjust audio tempo to match the new video speed",
        default: true, onLabel: "Sync audio", offLabel: "Remove audio",
      },
    ],
    suggestOutput: (v) => `output_${v.speed}x.mp4`,
    generate: (input, output, v) => {
      const speed = parseFloat(String(v.speed));
      const pts = (1 / speed).toFixed(4);
      const atempo = speed > 2
        ? `atempo=2.0,atempo=${(speed / 2).toFixed(2)}`
        : speed < 0.5
          ? `atempo=0.5,atempo=${(speed * 2).toFixed(2)}`
          : `atempo=${speed.toFixed(2)}`;
      const audioParts: Part[] = v.keepAudio
        ? [p(" -filter:a", "flag", "Audio filter for speed"), p(` "${atempo}"`, "filter")]
        : [p(" -an", "flag", "Remove audio")];
      return build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          p(" -filter:v", "flag", "Video filter"), p(` "setpts=${pts}*PTS"`, "filter"),
          ...audioParts,
          p(` ${output}`, "output"),
        ],
        [
          { flag: `setpts=${pts}*PTS`, meaning: `Multiply each frame's timestamp by ${pts} — makes video play at ${speed}× speed` },
          v.keepAudio
            ? { flag: `atempo`, meaning: `Adjust audio tempo to ${speed}× speed (max 2.0 per filter, chained if needed)` }
            : { flag: "-an", meaning: "Remove audio track from output" },
        ]
      );
    },
  },

  // 9 ── Rotate ───────────────────────────────────────────────────────────────
  {
    id: "rotate",
    label: "Rotate / Flip",
    emoji: "🔃",
    tagline: "Fix orientation or mirror the video",
    category: "edit",
    defaultInputExt: "mp4",
    opts: [
      {
        kind: "select", id: "rotation", label: "Rotation",
        hint: "Useful for videos shot sideways on a phone",
        choices: [
          { value: "none",  label: "No rotation" },
          { value: "cw90",  label: "90° Clockwise" },
          { value: "ccw90", label: "90° Counter-clockwise" },
          { value: "180",   label: "180° — Upside down" },
        ],
        default: "cw90",
      },
      {
        kind: "select", id: "flip", label: "Flip / Mirror",
        choices: [
          { value: "none",  label: "No flip" },
          { value: "hflip", label: "Horizontal (mirror)" },
          { value: "vflip", label: "Vertical (upside down)" },
        ],
        default: "none",
      },
    ],
    suggestOutput: (_v) => "output_rotated.mp4",
    generate: (input, output, v) => {
      const rot = String(v.rotation);
      const flip = String(v.flip);
      const filters: string[] = [];
      if (rot === "cw90")  filters.push("transpose=1");
      if (rot === "ccw90") filters.push("transpose=2");
      if (rot === "180")   filters.push("hflip,vflip");
      if (flip === "hflip") filters.push("hflip");
      if (flip === "vflip") filters.push("vflip");
      const hasFilter = filters.length > 0;
      const filterStr = filters.join(",");
      const vCodec = hasFilter ? "libx264" : "copy";
      const filterParts: Part[] = hasFilter
        ? [p(" -vf", "flag", "Video filter"), p(` "${filterStr}"`, "filter")]
        : [];
      return build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          ...filterParts,
          p(" -c:v", "flag", "Video codec"), p(` ${vCodec}`, "value"),
          p(" -c:a", "flag", "Audio codec"), p(" copy", "value"),
          p(` ${output}`, "output"),
        ],
        [
          ...(rot !== "none" ? [{ flag: "transpose", meaning: rot === "cw90" ? "Rotate 90° clockwise" : rot === "ccw90" ? "Rotate 90° counter-clockwise" : "Rotate 180°" }] : []),
          ...(flip !== "none" ? [{ flag: flip, meaning: flip === "hflip" ? "Flip horizontally (mirror image)" : "Flip vertically" }] : []),
          { flag: `-c:v ${vCodec}`, meaning: hasFilter ? "Re-encode required when applying video filters" : "Copy video — no re-encoding needed" },
          { flag: "-c:a copy", meaning: "Copy audio without re-encoding" },
        ]
      );
    },
  },

  // 10 ── Extract Frame ────────────────────────────────────────────────────────
  {
    id: "extract-frame",
    label: "Extract Frame",
    emoji: "🖼️",
    tagline: "Grab a single frame as a PNG or JPG image",
    category: "extract",
    defaultInputExt: "mp4",
    opts: [
      { kind: "timestamp", id: "timestamp", label: "Timestamp", hint: "The exact moment to capture (HH:MM:SS)", default: "00:00:05" },
      {
        kind: "select", id: "format", label: "Image format",
        choices: [
          { value: "png", label: "PNG", description: "Lossless — perfect quality" },
          { value: "jpg", label: "JPG", description: "Smaller file size" },
        ],
        default: "png",
      },
      {
        kind: "slider", id: "quality", label: "JPG Quality",
        hint: "Lower number = higher quality (1 is best, 31 is worst)",
        min: 1, max: 31, step: 1, default: 2,
        formatValue: (v) => `${v} — ${v <= 3 ? "Excellent" : v <= 8 ? "Good" : v <= 15 ? "Fair" : "Low"}`,
        visibleWhen: (v) => v.format === "jpg",
      },
    ],
    suggestOutput: (v) => `frame.${v.format}`,
    generate: (input, output, v) => {
      const isJpg = v.format === "jpg";
      const qualityParts: Part[] = isJpg
        ? [p(" -q:v", "flag", "JPEG quality (1=best, 31=worst)"), p(` ${v.quality}`, "value")]
        : [];
      return build(
        [
          p("ffmpeg", "cmd"),
          p(" -i", "flag", "Input file"), p(` ${input}`, "input"),
          p(" -ss", "flag", "Seek to timestamp"), p(` ${v.timestamp}`, "value"),
          p(" -frames:v", "flag", "Number of video frames to output"), p(" 1", "value"),
          ...qualityParts,
          p(` ${output}`, "output"),
        ],
        [
          { flag: `-ss ${v.timestamp}`, meaning: `Seek to ${v.timestamp} in the video` },
          { flag: "-frames:v 1", meaning: "Extract exactly one frame, then stop" },
          ...(isJpg ? [{ flag: `-q:v ${v.quality}`, meaning: `JPEG quality scale: ${v.quality} (1 = best quality, 31 = most compressed)` }] : []),
        ]
      );
    },
  },
];
