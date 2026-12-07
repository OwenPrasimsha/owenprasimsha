// Mesin ASCII untuk generator: piksel → teks → HTML. Semua berjalan di browser.
export const CELL = 0.6; // lebar : tinggi satu karakter monospace pada line-height 1
export const SUB = 4; // tiap karakter = rata-rata SUB × SUB piksel
export const RAMPS: Record<string, string> = { classic: ".:-=+*#%@", blocks: "░▒▓█" };
const MONO = "ui-monospace,Menlo,Consolas,monospace";

/** Kepadatan 0–1 per karakter. "alpha" untuk teks, "light"/"dark" = bagian gambar yang menjadi padat. */
export function density({ data, width, height }: ImageData, ink: "alpha" | "light" | "dark", invert: boolean) {
  const cols = Math.floor(width / SUB), rows = Math.floor(height / SUB);
  const value = new Float32Array(cols * rows), alpha = new Float32Array(cols * rows);
  let min = 1, max = 0;
  for (let i = 0; i < value.length; i++) {
    const x0 = (i % cols) * SUB, y0 = Math.floor(i / cols) * SUB;
    let lum = 0, a = 0;
    for (let y = y0; y < y0 + SUB; y++) {
      for (let x = x0; x < x0 + SUB; x++) {
        const p = (y * width + x) * 4, pa = data[p + 3] / 255;
        a += pa;
        lum += ((0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255) * pa;
      }
    }
    alpha[i] = a / (SUB * SUB);
    value[i] = ink === "alpha" ? alpha[i] : a ? lum / a : 0;
    if (a) { min = Math.min(min, value[i]); max = Math.max(max, value[i]); }
  }
  if (ink === "alpha") return { cols, rows, value: invert ? value.map((v) => 1 - v) : value };

  // Gambar: regangkan kontras; piksel transparan tetap kosong
  const range = max - min > 0.02 ? max - min : 0;
  const flip = (ink === "dark") !== invert;
  return {
    cols, rows,
    value: value.map((v, i) => {
      const n = range ? (v - min) / range : v;
      return (flip ? 1 - n : n) * alpha[i];
    }),
  };
}

// Acak tetap per posisi, supaya tekstur tidak berkedip saat pengaturan diubah
const grain = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };

export function toText({ cols, rows, value }: ReturnType<typeof density>, ramp: string, texture: boolean) {
  const chars = Array.from(ramp);
  const lines: string[] = [];
  for (let y = 0; y < rows; y++) {
    let line = "";
    for (let x = 0; x < cols; x++) {
      const v = value[y * cols + x];
      if (v < 0.12) { line += " "; continue; }
      const tone = texture ? Math.max(0, v - grain(y * cols + x) * 0.35) : v;
      line += chars[Math.min(chars.length - 1, Math.floor(tone * chars.length))];
    }
    lines.push(line.trimEnd());
  }
  while (lines.length && !lines[0]) lines.shift();
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  const indent = Math.min(...lines.filter(Boolean).map((l) => l.length - l.trimStart().length));
  return lines.map((l) => l.slice(indent)).join("\n");
}

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Satu elemen <pre> mandiri; ukuran huruf mengecil mengikuti lebar layar. */
export function toHtml(art: string, o: { label: string; color: string; background: string }) {
  const cols = Math.max(...art.split("\n").map((l) => Array.from(l).length));
  const vw = (88 / (cols * CELL)).toFixed(2);
  const style = `margin:0;padding:1em;overflow:auto;background:${o.background};color:${o.color};font-family:${MONO};font-size:min(12px,${vw}vw);line-height:1;letter-spacing:0`;
  return `<pre role="img" aria-label="${escape(o.label.replace(/\s+/g, " ").trim())}" style="${style}">\n${escape(art)}</pre>`;
}

export const toDocument = (pre: string, o: { title: string; background: string; lang: string }) => `<!DOCTYPE html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(o.title)}</title>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:${o.background}">
${pre}
</body>
</html>
`;
