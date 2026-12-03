// Builds the sales presentation nexusMAUT-Uebersicht.pptx (German) from the screenshots in
// scripts/deck/screenshots:   node scripts/deck/build-deck.cjs
// The screenshots show the demo database (fictional «Musterbank» customers, demo users Lea Keller /
// Marco Brunner) – never the production data. Icons are the app's own line icons
// (src/components/home/HomeIcon.tsx), rendered with sharp.
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");
const { applyTheme } = require("./apply-theme.cjs");

const ROOT = path.join(__dirname, "..", "..");
const SHOTS = path.join(__dirname, "screenshots");
const OUT = path.join(ROOT, "nexusMAUT-Uebersicht.pptx");

// The app's palette: petrol accent on navy text, status colours as in the app.
const THEME = {
  name: "nexusMAUT",
  headFontFace: "Arial",
  bodyFontFace: "Arial",
  colors: {
    dk1: "1B2033", lt1: "FFFFFF", dk2: "0F1220", lt2: "F4F5F9",
    accent1: "0C8599", // petrol – the app's accent
    accent2: "2B8A3E", // ok / erledigt
    accent3: "C92A2A", // danger / Ausführen
    accent4: "B07800", // warn / ausgesetzt
    accent5: "646B80", // muted
    accent6: "F59F00", // service ⚡
    hlink: "0C8599", folHlink: "0C8599",
  },
};
const INK = "1B2033", NAVY = "0F1220", MUTED = "646B80", ACCENT = "0C8599", LIGHT = "F4F5F9", LINE = "DDE1EA", RED = "C92A2A";

// ---- Icons (paths from HomeIcon.tsx) ----
const ICON_PATHS = {
  users: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.3a3.5 3.5 0 010 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2",
  user: "M12 11.5a4 4 0 100-8 4 4 0 000 8zM4.5 21c.7-4 3.7-6.5 7.5-6.5s6.8 2.5 7.5 6.5",
  filter: "M3.5 5h17l-6.5 8v6l-4 2v-8L3.5 5z",
  route: "M6 19a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM18 10a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM8.5 16.5h6a3.5 3.5 0 000-7h-5a3.5 3.5 0 010-7h6",
  steps: "M4 6h3v3H4zM10.5 7.5H20M4 15h3v3H4zM10.5 16.5H20M5.5 9v6",
  bolt: "M13 2.5L5 13.5h6l-1 8 8-11h-6l1-8z",
  braces: "M8 4c-2 0-2.5 1-2.5 3v2c0 1.5-.7 2.5-2 3 1.3.5 2 1.5 2 3v2c0 2 .5 3 2.5 3M16 4c2 0 2.5 1 2.5 3v2c0 1.5.7 2.5 2 3-1.3.5-2 1.5-2 3v2c0 2-.5 3-2.5 3",
  check: "M4 12.5l5 5L20 6.5",
  checklist: "M4 6.5l1.5 1.5L8 5.5M4 12.5l1.5 1.5L8 11.5M4 18.5l1.5 1.5L8 17.5M11 7h9M11 13h9M11 19h9",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z",
  calendar: "M4 6h16v14H4zM4 10h16M8 3.5v4M16 3.5v4",
  coins: "M12 6c4.4 0 8-1.1 8-2.5S16.4 1 12 1 4 2.1 4 3.5 7.6 6 12 6zM4 3.5v5C4 9.9 7.6 11 12 11s8-1.1 8-2.5v-5M4 8.5v5C4 14.9 7.6 16 12 16s8-1.1 8-2.5v-5",
  layers: "M3 8l9-4.5L21 8l-9 4.5L3 8zM3 12.5l9 4.5 9-4.5M3 17l9 4.5 9-4.5",
  sliders: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
  refresh: "M20 11a8 8 0 00-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0014.5 4.5L20 16M20 20v-4h-4",
  dice: "M4.5 4.5h15v15h-15zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01",
  message: "M4 5h16v11H9l-5 4V5zM8 9.5h8M8 12.5h5",
  shield: "M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6l8-3zM8.5 12l2.5 2.5 4.5-5",
  lock: "M6 10.5h12v10H6zM8.5 10.5V7.5a3.5 3.5 0 017 0v3M12 14.5v2.5",
  key: "M15 9.5a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM14 12.5l7 7M18 16.5l2-2M16 14.5l1.5-1.5",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
  server: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01",
  settings:
    "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7 7 0 01-2 1.2L14.8 20.5h-4l-.3-1.9a7 7 0 01-2-1.2l-1.9.7-2-3.4 1.6-1.2a7 7 0 010-2.4L4.6 9.9l2-3.4 1.9.7a7 7 0 012-1.2L10.8 4h4l.3 1.9a7 7 0 012 1.2l1.9-.7 2 3.4-1.6 1.2a7 7 0 010 2.5z",
  arrow: "M5 12h14M13 6l6 6-6 6",
  alert: "M12 3.5L2.5 20h19L12 3.5zM12 10v4.5M12 17.5h.01",
  trend: "M3.5 17.5l6-6 4 4 7-8M15 7.5h5.5V13",
  send: "M3.5 11.5L21 4l-6.5 17-3-7.5-8-2zM11.5 13.5L21 4",
};
const iconCache = new Map();
/** The icon as a PNG data URL: white on a petrol circle (default) or plain in `color`. */
async function icon(name, { circle = true, color = "FFFFFF", bg = ACCENT } = {}) {
  const key = `${name}-${circle}-${color}-${bg}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const inner = `<path d="${ICON_PATHS[name]}" fill="none" stroke="#${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const svg = circle
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#${bg}"/><g transform="translate(8 8)">${inner}</g></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24">${inner}</svg>`;
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  const data = `image/png;base64,${png.toString("base64")}`;
  iconCache.set(key, data);
  return data;
}

// ---- Screenshots ----
const pngSize = (file) => {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};
/** A screenshot fitted into the box (aspect kept, top-left unless `center`), on a white card with a soft shadow; optional caption. */
function shot(slide, file, box, { caption, center = false, name } = {}) {
  const full = path.join(SHOTS, file);
  const { w: pw, h: ph } = pngSize(full);
  const capH = caption ? 0.34 : 0;
  const pad = 0.06;
  const scale = Math.min((box.w - 2 * pad) / pw, (box.h - capH - 2 * pad) / ph);
  const w = pw * scale, h = ph * scale;
  const x = center ? box.x + (box.w - w - 2 * pad) / 2 : box.x;
  slide.addShape("rect", {
    x, y: box.y, w: w + 2 * pad, h: h + 2 * pad,
    fill: { color: "FFFFFF" }, line: { color: LINE, width: 0.75 },
    shadow: { type: "outer", color: "1B2033", opacity: 0.14, blur: 10, offset: 3, angle: 90 },
    objectName: `${name ?? file} frame`,
  });
  slide.addImage({ path: full, x: x + pad, y: box.y + pad, w, h, altText: caption ?? file, objectName: name ?? file });
  if (caption) {
    slide.addText(caption, {
      x, y: box.y + h + 2 * pad + 0.08, w: Math.max(w + 2 * pad, 3.5), h: 0.26,
      fontSize: 11, italic: true, color: MUTED, margin: 0, isTextBox: true, objectName: `${name ?? file} caption`,
    });
  }
  return { x, y: box.y, w: w + 2 * pad, h: h + 2 * pad + capH };
}

/** Feature rows: icon in a petrol circle, text beside it. */
async function features(slide, items, { x, y, w, rowH = 0.8, size = 14 }) {
  for (const [i, [ic, text]] of items.entries()) {
    const top = y + i * rowH;
    slide.addImage({ data: await icon(ic), x, y: top + 0.02, w: 0.36, h: 0.36, altText: "", objectName: `feature icon ${i + 1}` });
    slide.addText(text, { x: x + 0.52, y: top - 0.02, w: w - 0.52, h: rowH - 0.05, fontSize: size, color: INK, valign: "top", margin: 0, isTextBox: true, objectName: `feature ${i + 1}` });
  }
}

/** A card with icon (left of the heading when `compact`), bold heading and text. */
async function card(slide, { x, y, w, h, ic, title, text, fill = LIGHT, dark = false, compact = false }) {
  slide.addShape("rect", { x, y, w, h, fill: { color: fill }, line: { color: fill, width: 0 }, objectName: `card ${title}` });
  const iconOpts = dark ? { bg: "FFFFFF", color: NAVY } : {};
  if (compact) {
    slide.addImage({ data: await icon(ic, iconOpts), x: x + 0.25, y: y + 0.25, w: 0.42, h: 0.42, altText: "", objectName: `card icon ${title}` });
    slide.addText(title, { x: x + 0.85, y: y + 0.24, w: w - 1.05, h: 0.44, fontSize: 16, bold: true, color: dark ? "FFFFFF" : INK, valign: "middle", margin: 0, isTextBox: true, objectName: `card title ${title}` });
    slide.addText(text, { x: x + 0.85, y: y + 0.72, w: w - 1.05, h: h - 0.85, fontSize: 13, color: dark ? "D5D8E3" : "3A4054", valign: "top", margin: 0, isTextBox: true, objectName: `card text ${title}` });
    return;
  }
  if (ic) slide.addImage({ data: await icon(ic, iconOpts), x: x + 0.25, y: y + 0.25, w: 0.42, h: 0.42, altText: "", objectName: `card icon ${title}` });
  const top = y + (ic ? 0.85 : 0.25);
  slide.addText(title, { x: x + 0.25, y: top, w: w - 0.5, h: 0.4, fontSize: 16, bold: true, color: dark ? "FFFFFF" : INK, margin: 0, isTextBox: true, objectName: `card title ${title}` });
  slide.addText(text, { x: x + 0.25, y: top + 0.44, w: w - 0.5, h: h - (top - y) - 0.6, fontSize: 13, color: dark ? "D5D8E3" : "3A4054", valign: "top", margin: 0, isTextBox: true, objectName: `card text ${title}` });
}

/** A small label like the app's badges (square: Quick Look previews can't draw rounded shapes). */
function badge(slide, text, { x, y, w, fill, color, size = 11 }) {
  slide.addShape("rect", { x, y, w, h: 0.32, fill: { color: fill }, line: { color: fill, width: 0 }, objectName: `badge ${text}` });
  slide.addText(text, { x, y, w, h: 0.32, fontSize: size, bold: true, color, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `badge text ${text}` });
}

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.33 × 7.5 in, like the nexusAd and nexusEAM decks
  pres.title = "nexusMAUT – Übersicht";
  pres.subject = "Marketing Automation: Kunden, Selektionen, Journeys";
  pres.author = "nexusMAUT";
  pres.company = "nexusMAUT";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };

  // ---- Layouts ----
  pres.defineSlideMaster({
    title: "DARK",
    background: { color: NAVY },
    objects: [
      { placeholder: { options: { name: "eyebrow", type: "body", x: 0.7, y: 0.6, w: 11.9, h: 0.35, fontSize: 11, color: "8FD3DE", charSpacing: 3, margin: 0 }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 1.9, w: 6.9, h: 2.6, fontSize: 46, bold: true, color: "FFFFFF", align: "left", valign: "bottom", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 4.7, w: 6.5, h: 1.3, fontSize: 17, color: "C9CDDA", align: "left", valign: "top", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: "FFFFFF" },
    margin: [0.5, 0.6, 0.6, 0.6],
    objects: [
      { placeholder: { options: { name: "eyebrow", type: "body", x: 0.6, y: 0.38, w: 9, h: 0.3, fontSize: 10.5, bold: true, color: ACCENT, charSpacing: 3, margin: 0 }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.7, w: 12.1, h: 0.75, fontSize: 32, bold: true, color: INK, align: "left", valign: "top", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 1.45, w: 12.0, h: 0.55, fontSize: 15, color: MUTED, align: "left", valign: "top", margin: 0 }, text: "" } },
      { text: { text: "nexusMAUT", options: { x: 0.6, y: 7.02, w: 3, h: 0.25, fontSize: 9, bold: true, color: MUTED, charSpacing: 2, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.02, w: 0.5, h: 0.25, fontSize: 9, color: MUTED, align: "right" },
  });

  const content = (section, eyebrow, title, lead) => {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
    s.addText(eyebrow.toUpperCase(), { placeholder: "eyebrow" });
    s.addText(title, { placeholder: "title" });
    if (lead) s.addText(lead, { placeholder: "body" });
    return s;
  };

  // ======== Einstieg ========
  pres.addSection({ title: "Einstieg" });
  {
    const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Einstieg" });
    s.addText("NEXUSMAUT · MARKETING AUTOMATION", { placeholder: "eyebrow" });
    s.addText("Die richtigen Kunden. Im richtigen Moment.", { placeholder: "title" });
    s.addText("Die passenden Kunden finden, jeden persönlich begleiten – und aus jeder Antwort das nächste Geschäft machen. Kundenpotenziale ausschöpfen statt Listen abarbeiten.", { placeholder: "body" });
    s.addText("Kunden · Selektionen · Journeys · Events · Ausführen · Feedback · Kundenpotenziale", { x: 0.7, y: 6.55, w: 8, h: 0.35, fontSize: 13, color: "9AA0B8", margin: 0, isTextBox: true, objectName: "tagline" });
    // decorative: customers → Selektion → journey steps (as on the homepage)
    const gx = 8.3, gy = 1.6, picked = new Set([3, 9, 12, 20, 26, 31, 37, 44]);
    s.addShape("rect", { x: 8.0, y: 1.2, w: 4.75, h: 5.0, fill: { color: "171B2D" }, line: { color: "262B42", width: 0.75 }, objectName: "hero panel" });
    s.addText("KUNDEN", { x: gx, y: gy - 0.12, w: 2, h: 0.2, fontSize: 8, color: "8A90A8", charSpacing: 2, margin: 0, isTextBox: true, objectName: "hero label kunden" });
    for (let i = 0; i < 48; i++) {
      const on = picked.has(i);
      s.addShape("rect", { x: gx + (i % 8) * 0.27, y: gy + 0.2 + Math.floor(i / 8) * 0.27, w: 0.15, h: 0.15, fill: { color: on ? "3BC9DB" : "3A4058" }, line: { color: on ? "3BC9DB" : "3A4058", width: 0 }, objectName: `dot ${i}` });
    }
    s.addShape("rect", { x: 10.85, y: 2.05, w: 1.6, h: 0.75, fill: { color: "0F1220" }, line: { color: "3BC9DB", width: 1.5 }, objectName: "hero selektion" });
    s.addText([{ text: "Selektion", options: { bold: true, color: "FFFFFF", breakLine: true } }, { text: "8 Treffer", options: { color: "9AA0B8", fontSize: 10 } }], { x: 10.85, y: 2.05, w: 1.6, h: 0.75, fontSize: 13, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "hero selektion text" });
    s.addText("JOURNEY", { x: gx, y: 4.15, w: 2, h: 0.2, fontSize: 8, color: "8A90A8", charSpacing: 2, margin: 0, isTextBox: true, objectName: "hero label journey" });
    const steps = [["Brief", true], ["Anruf", true], ["Termin", false], ["Feedback", false]];
    s.addShape("line", { x: gx + 0.3, y: 4.85, w: 3.45, h: 0, line: { color: "3A4058", width: 2 }, objectName: "hero line" });
    for (const [i, [label, done]] of steps.entries()) {
      const x = gx + i * 1.15;
      s.addShape("rect", { x, y: 4.55, w: 0.6, h: 0.6, fill: { color: done ? "0C8599" : "0F1220" }, line: { color: done ? "0C8599" : "3A4058", width: 1.25 }, objectName: `hero step ${label}` });
      if (done) s.addImage({ data: await icon("check", { circle: false, color: "FFFFFF" }), x: x + 0.13, y: 4.68, w: 0.34, h: 0.34, altText: "", objectName: `hero check ${label}` });
      else s.addText(String(i + 1), { x, y: 4.55, w: 0.6, h: 0.6, fontSize: 14, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `hero num ${label}` });
      s.addText(label, { x: x - 0.25, y: 5.25, w: 1.1, h: 0.3, fontSize: 10, color: "9AA0B8", align: "center", margin: 0, isTextBox: true, objectName: `hero step label ${label}` });
    }
    s.addNotes("nexusMAUT ist eine schlanke Marketing-Automation mit einem Ziel: mehr aus den Kunden machen, die Sie schon haben. Die passenden Kunden finden, sie Schritt für Schritt begleiten – und jede Antwort in die nächste Chance verwandeln.");
  }

  {
    const s = content("Einstieg", "Warum", "Kundendaten sind da – nur nicht beisammen", "Produkte im Kernsystem, Kontakte im CRM, Aktionen in Listen. nexusMAUT bringt Daten, Zielgruppe und Ablauf zusammen.");
    const pains = [
      ["Listen statt Zielgruppen", "Wer bekommt das Angebot? Jede Kampagne beginnt mit einem Export und viel Handarbeit."],
      ["Abläufe im Kopf", "Brief, Anruf, Termin – wer ist wo? Der Stand steckt in E-Mails und Tabellen."],
      ["Potenzial bleibt liegen", "Was hat der Kunde gesagt? Interesse versandet beim Callcenter – niemand fasst nach."],
    ];
    const gains = [
      ["Selektionen auf Knopfdruck", "Bedingungen auf Kunde, Positionen und Transaktionen – mit den aktuellen Treffern."],
      ["Journeys für jeden Kunden", "Jeder Schritt mit Status, persönlichem Inhalt und Datenprüfung."],
      ["Jede Chance sichtbar", "Leads, Chancen und Interesse auf einer Liste – pro Kunde über alle Journeys."],
    ];
    s.addText("HEUTE", { x: 0.6, y: 2.25, w: 5.6, h: 0.3, fontSize: 11, bold: true, color: MUTED, charSpacing: 3, margin: 0, isTextBox: true, objectName: "today label" });
    s.addText("MIT NEXUSMAUT", { x: 6.85, y: 2.25, w: 5.9, h: 0.3, fontSize: 11, bold: true, color: ACCENT, charSpacing: 3, margin: 0, isTextBox: true, objectName: "with label" });
    for (const [i, [t, d]] of pains.entries()) await card(s, { x: 0.6, y: 2.7 + i * 1.4, w: 5.75, h: 1.25, title: t, text: d, fill: LIGHT });
    for (const [i, [t, d]] of gains.entries()) await card(s, { x: 6.85, y: 2.7 + i * 1.4, w: 5.9, h: 1.25, title: t, text: d, fill: NAVY, dark: true });
    s.addText("→", { x: 6.33, y: 4.1, w: 0.55, h: 0.5, fontSize: 26, color: ACCENT, align: "center", margin: 0, isTextBox: true, objectName: "arrow" });
    s.addNotes("Der typische Ausgangspunkt: Die Daten existieren, aber Zielgruppe, Ablauf und Rückmeldung leben an verschiedenen Orten.");
  }

  {
    const s = content("Einstieg", "Auf einen Blick", "Von der Zielgruppe bis zum nächsten Geschäft", "Fünf Schritte – alles in einer Anwendung, im Browser.");
    const flow = [
      ["users", "Kunden", "mit Produkten, Positionen, Transaktionen und Attributen"],
      ["filter", "Selektion", "findet die Zielgruppe nach Ihren Bedingungen"],
      ["route", "Journey", "Schritte mit Aktion, Inhalt und Feedback-Optionen"],
      ["send", "Ausführen", "übergibt bereite Schritte an das System der Aktion"],
      ["trend", "Potenzial", "Leads und Chancen aus jeder Antwort – bereit zum Nachfassen"],
    ];
    const w = 2.25, gap = 0.21;
    for (const [i, [ic, t, d]] of flow.entries()) {
      const x = 0.6 + i * (w + gap);
      s.addShape("rect", { x, y: 2.35, w, h: 2.6, fill: { color: i === 3 ? NAVY : LIGHT }, line: { color: i === 3 ? NAVY : LIGHT, width: 0 }, objectName: `flow ${t}` });
      s.addImage({ data: await icon(ic, i === 3 ? { bg: RED } : {}), x: x + 0.25, y: 2.6, w: 0.55, h: 0.55, altText: "", objectName: `flow icon ${t}` });
      s.addText(`${i + 1}  ${t}`, { x: x + 0.25, y: 3.35, w: w - 0.4, h: 0.4, fontSize: 17, bold: true, color: i === 3 ? "FFFFFF" : INK, margin: 0, isTextBox: true, objectName: `flow title ${t}` });
      s.addText(d, { x: x + 0.25, y: 3.8, w: w - 0.45, h: 1.0, fontSize: 13, color: i === 3 ? "D5D8E3" : "3A4054", valign: "top", margin: 0, isTextBox: true, objectName: `flow text ${t}` });
      if (i < flow.length - 1) s.addText("›", { x: x + w - 0.02, y: 3.35, w: gap + 0.04, h: 0.4, fontSize: 20, bold: true, color: ACCENT, align: "center", margin: 0, isTextBox: true, objectName: `flow arrow ${i}` });
    }
    const stats = [["5", "Status pro Schritt – vom Vorschlag bis Erledigt"], ["6", "Feedback-Bedeutungen von Lead bis Kein Interesse"], ["1", "Klick «Ausführen» für alle bereiten Schritte"], ["0", "Installation – läuft im Browser"]];
    stats.forEach(([n, l], i) => {
      const x = 0.6 + i * 3.08;
      s.addText(n, { x, y: 5.3, w: 0.9, h: 1.0, fontSize: 54, bold: true, color: ACCENT, margin: 0, isTextBox: true, objectName: `stat ${i}` });
      s.addText(l, { x: x + 0.85, y: 5.45, w: 2.05, h: 0.85, fontSize: 13, color: "3A4054", valign: "middle", margin: 0, isTextBox: true, objectName: `stat label ${i}` });
    });
    s.addNotes("Der ganze Weg in fünf Stationen – und am Ende steht nicht ein versandter Brief, sondern ein Kunde, bei dem Sie wissen, wo sein nächstes Bedürfnis liegt. Das ausführende System – Druckerei, Kundencenter, E-Mail-Versand – bleibt das, was Sie schon haben.");
  }

  {
    const s = content("Einstieg", "So funktioniert's", "In vier Schritten startklar", "Kein Projekt, keine Installation – anmelden und loslegen.");
    const steps = [
      ["Anmelden", "Mit E-Mail und Passwort oder über nexusIdentity. Die erste Person wird Admin, weitere erhalten eine Rolle."],
      ["Datenmodell einrichten", "Attribute, Produkttypen, Services und Aktionen – ohne Programmierung; Daten per CSV, Excel oder JSON hochladen."],
      ["Zielgruppe finden", "Kunden Selektion definieren, Treffer prüfen, Journey zuweisen."],
      ["Begleiten und nachfassen", "Ausführen, Antworten sammeln – und die Kunden mit Potenzial gezielt weiterbegleiten."],
    ];
    steps.forEach(([t, d], i) => {
      const y = 2.3 + i * 1.1;
      s.addShape("rect", { x: 0.6, y, w: 0.62, h: 0.62, fill: { color: ACCENT }, line: { color: ACCENT, width: 0 }, objectName: `step ${i + 1}` });
      s.addText(String(i + 1), { x: 0.6, y, w: 0.62, h: 0.62, fontSize: 20, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `step number ${i + 1}` });
      s.addText(t, { x: 1.45, y: y - 0.02, w: 4.7, h: 0.35, fontSize: 16, bold: true, color: INK, margin: 0, isTextBox: true, objectName: `step title ${i + 1}` });
      s.addText(d, { x: 1.45, y: y + 0.34, w: 4.7, h: 0.65, fontSize: 13, color: "3A4054", valign: "top", margin: 0, isTextBox: true, objectName: `step text ${i + 1}` });
    });
    shot(s, "mau-start.png", { x: 6.5, y: 2.2, w: 6.2, h: 4.65 }, { caption: "Startseite: «Heute – was ansteht» mit den dringendsten KundenJourneys" });
    s.addNotes("Nach dem Anmelden zeigt die Startseite, was heute ansteht: aktive KundenJourneys, offene Schritte, Datenfehler – und eine Kachel pro Bereich.");
  }

  // ======== 01 Kunden ========
  pres.addSection({ title: "Kunden" });
  {
    const s = content("Kunden", "01 · Kunden", "Jeder Kunde mit allem, was zählt", "Kunden mit Produkten, Positionen und Transaktionen – aufklappbar in einer Liste, direkt bearbeitbar.");
    shot(s, "mau-customers.png", { x: 0.6, y: 2.15, w: 7.5, h: 4.75 }, { caption: "Kundenübersicht: Kunde → Positionen → Transaktionen, Bonität vom Service" });
    await features(s, [
      ["layers", "Positionen und Transaktionen pro Produkttyp mit eigenen Attributen: Text, Zahl, Datum, Ja/Nein, Auswahl"],
      ["sliders", "Kundenattribute wie Anrede oder Segment – in Formular, Liste, Selektion und Platzhaltern"],
      ["key", "Eindeutige ID pro Kunde, Position und Transaktion – z.B. die Kundennummer aus dem Kernsystem"],
      ["message", "Produkte und Kommunikationspräferenzen pro Kunde"],
    ], { x: 8.5, y: 2.3, w: 4.25, rowH: 1.05 });
    s.addNotes("Das Datenmodell bestimmen Sie: Produkttypen und ihre Attribute legt die Administration fest, ohne Programmierung.");
  }
  {
    const s = content("Kunden", "01 · Kunden", "Werte aus Ihren Systemen – mit Mock-Schalter", "Services liefern Attribute wie die Bonität. Gespeichert, als «echt» oder «Mock» markiert und auf Knopfdruck aktualisiert.");
    shot(s, "mau-services.png", { x: 0.6, y: 2.15, w: 7.3, h: 4.75 }, { caption: "Administration → Services: PUT- und GET-Attribute, Testen, Mock" });
    await features(s, [
      ["bolt", "«Service»-Attribute bei Kunde, Position und Transaktion – Typ und Auswahl kommen vom Service"],
      ["dice", "Mock-Schalter: Zufallswerte, solange die echte Schnittstelle noch fehlt"],
      ["refresh", "«Daten aktualisieren» holt alle Werte neu; Fehler werden vermerkt, alte Werte bleiben"],
      ["server", "Aufrufe auf dem Server, Antworten auch als Liste mit Spalten"],
    ], { x: 8.3, y: 2.3, w: 4.45, rowH: 1.05 });
    s.addNotes("Mit Mock lassen sich Selektionen und Journeys schon testen, bevor die Schnittstelle bereitsteht. Jeder Wert zeigt, woher er kommt.");
  }
  {
    const s = content("Kunden", "01 · Kunden", "Daten übernehmen statt abtippen", "Kunden, Positionen und Transaktionen aus dem Kernsystem laden – geprüft, bevor etwas gespeichert wird.");
    shot(s, "mau-data.png", { x: 0.6, y: 2.15, w: 7.3, h: 4.75 }, { caption: "Administration → Data Management: Initial Upload mit früheren Uploads" });
    await features(s, [
      ["layers", "CSV, Excel oder JSON – Typen, Kunden, Positionen und Transaktionen in einem Durchgang"],
      ["check", "«Test» zeigt Fehler mit Tabelle und Zeile, bevor etwas geschrieben wird"],
      ["key", "Kunden-, Positions- und Transaktionsnummern werden zur eindeutigen ID"],
      ["refresh", "Jeder Upload mit Namen – seine Daten lassen sich gezielt wieder löschen"],
    ], { x: 8.3, y: 2.3, w: 4.45, rowH: 1.05 });
    s.addNotes("Jeder Datensatz zeigt seine Quelle: aus welchem Upload und von wann – oder «Manuell» erfasst.");
  }
  {
    const s = content("Kunden", "01 · Kunden", "Depots mit Wertschriften – im Depot, nicht daneben", "Eine Position kann eine Tabelle haben: das Depot hält seine Wertschriften, Kauf und Verkauf sind seine Transaktionen.");
    shot(s, "mau-depot.png", { x: 0.6, y: 2.15, w: 7.9, h: 4.75 }, { caption: "Wertschriftendepot: Tabelle «Wertschriften» und die Käufe und Verkäufe" });
    await features(s, [
      ["layers", "Tabellen-Attribute mit eigenen Spalten – Titel, ISIN, Anzahl, Kurs, Wert; erfasst im Positionsdialog"],
      ["send", "Kauf und Verkauf als Transaktionen des Depots – mit Titel, ISIN, Anzahl, Kurs und Betrag"],
      ["filter", "Selektionen auf die Wertschriften: «hält Nestlé», «Summe Wert ≥ 500'000»"],
      ["braces", "Im Brief: {{#Position.depot.Wertschriften}} … {{/…}} und die Summe des Depots"],
    ], { x: 8.9, y: 2.3, w: 3.85, rowH: 1.1, size: 13.5 });
    s.addNotes("Die Bestände kommen wie im Kernsystem als Liste pro Depot – im Upload als eigenes Blatt «Tabellen». Das gleiche Prinzip passt für Deckungen einer Versicherung oder Tranchen einer Hypothek.");
  }

  // ======== 02 Kundenanalyse und Selektionen ========
  pres.addSection({ title: "Analyse & Selektionen" });
  {
    const s = content("Analyse & Selektionen", "02 · Kundenanalyse und Selektionen", "Die richtige Zielgruppe – und wer dahintersteckt", "Links die gespeicherten Selektionen, rechts für jede Auswahl: wie viele Kunden, wie alt, welche Produkte, welche Wertschriften.");
    shot(s, "mau-analysis.png", { x: 0.6, y: 2.15, w: 8.3, h: 4.75 }, { caption: "Selektion «Hält Nestlé»: Alter, Anrede, Produkte und ihre Nestlé-Positionen" });
    await features(s, [
      ["filter", "Bedingungen auf Kunde, Positionen, Transaktionen und Wertschriften – alle oder mindestens eine erfüllt"],
      ["eye", "Balkengrafiken zu jeder Auswahl – sofort, noch bevor etwas gespeichert ist"],
      ["check", "Selektion anklicken, anpassen, speichern – oder löschen"],
      ["route", "Gespeicherte Selektionen lassen sich Journeys zuweisen"],
    ], { x: 9.3, y: 2.3, w: 3.45, rowH: 1.1, size: 13.5 });
    s.addNotes("Bevor eine Kampagne startet, sieht das Marketing, wen sie trifft: Sind es die Richtigen? Wie verteilen sie sich? Erst dann wird die Auswahl als Selektion gespeichert.");
  }
  {
    const s = content("Analyse & Selektionen", "02 · Kundenanalyse und Selektionen", "Jeder Kunde der Auswahl – mit allem, was er hat", "«Kunden anzeigen» öffnet die Liste der Auswahl: Kunde → Positionen → Transaktionen, wie in der Kundenübersicht.");
    shot(s, "mau-analysis-customers.png", { x: 0.6, y: 2.15, w: 6.6, h: 4.75 }, { caption: "Die Kunden von «Hält Nestlé» mit ihren Positionen" });
    await card(s, { x: 7.6, y: 2.25, w: 2.5, h: 2.15, ic: "calendar", title: "Zeiträume", text: "«heute», Jahrestage, Geburtstag in 30 Tagen." });
    await card(s, { x: 10.25, y: 2.25, w: 2.5, h: 2.15, ic: "coins", title: "Summen", text: "Anzahl und Summen, z.B. Kartenumsatz 90 Tage ≥ CHF 1'000." });
    await card(s, { x: 7.6, y: 4.6, w: 2.5, h: 2.15, ic: "layers", title: "Wertschriften", text: "«hält ISIN …», Summe Wert im Depot." });
    await card(s, { x: 10.25, y: 4.6, w: 2.5, h: 2.15, ic: "bolt", title: "Service-Werte", text: "z.B. Bonitätsstufe A wie jedes Attribut." });
    s.addNotes("Selektionen werden immer frisch ausgewertet – wer heute dazugehört, ist morgen vielleicht nicht mehr dabei.");
  }

  // ======== 03 Journeys ========
  pres.addSection({ title: "Journeys" });
  {
    const s = content("Journeys", "03 · Journeys", "Abläufe mit persönlichem Inhalt", "Eine Journey ist eine Kampagne oder gehört zu einem Event – Schritte mit Aktion, Inhalt mit Platzhaltern und möglichen Feedbacks.");
    shot(s, "mau-journey-steps.png", { x: 0.6, y: 2.15, w: 12.1, h: 4.75 }, { caption: "Journey «Willkommen Neukunden»: Brief, Anruf, Einladung – mit Feedback-Optionen", center: true });
    s.addNotes("Platzhalter wie {{Kunde.Nachname}} oder {{Kunde.Bonität}} werden für jeden Kunden gefüllt. Unbekannte Platzhalter markiert der Editor sofort.");
  }
  {
    const s = content("Journeys", "03 · Journeys", "Testen, bevor ein Kunde es sieht", "Jeder Schritt lässt sich für einen echten Kunden aufbereiten – und jede Antwort des Kunden hat eine Bedeutung.");
    shot(s, "mau-step-test.png", { x: 0.6, y: 2.15, w: 6.6, h: 4.75 }, { caption: "Willkommensbrief für einen Kunden: Bausteine, Bedingungen, Formatierung" });
    shot(s, "mau-feedback-options.png", { x: 7.6, y: 2.15, w: 2.9, h: 4.75 }, { caption: "Feedback-Optionen" });
    const meanings = [["Lead", "E6F4EA", "2B8A3E"], ["Chance", "E6F4EA", "2B8A3E"], ["Interesse", "E3F4F7", ACCENT], ["Indifferent", "EEF0F4", MUTED], ["Kein Interesse aktuell", "FFF4DB", "8A5A00"], ["Kein Interesse", "FDECEC", RED]];
    s.addText("BEDEUTUNGEN", { x: 10.85, y: 2.2, w: 1.9, h: 0.3, fontSize: 10, bold: true, color: MUTED, charSpacing: 2, margin: 0, isTextBox: true, objectName: "meanings label" });
    meanings.forEach(([t, fill, color], i) => badge(s, t, { x: 10.85, y: 2.6 + i * 0.5, w: 1.9, fill, color, size: 10.5 }));
    s.addNotes("Die Bedeutungen machen Feedback auswertbar: Leads und Chancen gehen an den Vertrieb, «Kein Interesse aktuell» kommt später wieder.");
  }
  {
    const s = content("Journeys", "03 · Journeys", "Inhalte, die mitdenken", "Formatiert wie ein Brief, mit Bedingungen pro Kunde und Textbausteinen, die man einmal pflegt.");
    shot(s, "mau-step-editor.png", { x: 0.6, y: 2.15, w: 7.4, h: 4.75 }, { caption: "Schritt bearbeiten: Werkzeugleiste, Textbausteine, «Bedingung einfügen»" });
    await features(s, [
      ["sliders", "Fett, Kursiv, Titel, Listen, Links – mit Vorschau; pro Aktion auch «Nur Text», z.B. SMS mit 160 Zeichen"],
      ["filter", "Bedingungen: «Sehr geehrte Frau» oder «Herr», ein Absatz nur bei Bonität A – per Dialog eingefügt"],
      ["layers", "Textbausteine für Anrede, Signatur, Rechtliches – einmal ändern, überall aktuell"],
      ["check", "«Testen» zeigt das Ergebnis für einen echten Kunden und welche Bedingung zutraf"],
    ], { x: 8.4, y: 2.3, w: 4.35, rowH: 1.05, size: 13.5 });
    s.addNotes("Das ausführende System erhält den Inhalt als Text und – bei formatierten Aktionen – zusätzlich als HTML.");
  }

  // ======== 04 KundenJourneys ========
  pres.addSection({ title: "Kunden Journeys" });
  {
    const s = content("Kunden Journeys", "04 · Kunden Journeys", "Jeden Kunden auf seiner Journey begleiten", "Journey einer Selektion oder einzelnen Kunden zuweisen – und pro Kunde sehen, wo er steht.");
    shot(s, "mau-cj.png", { x: 0.6, y: 2.15, w: 12.1, h: 4.75 }, { caption: "Links Feedback Mgt, Kampagnen und Events – rechts die KundenJourneys mit Fortschritt, Feedbacks ▲ / ▼, «Daten prüfen» und «Ausführen»", center: true });
    s.addNotes("Wer die Journey schon aktiv hat, wird beim Zuweisen übersprungen. Die Schritte werden kopiert – spätere Änderungen an der Vorlage verändern laufende Journeys nicht.");
  }
  {
    const s = content("Kunden Journeys", "04 · Kunden Journeys", "Status, Daten und Feedback pro Schritt", "Ein Blick zeigt, was erledigt ist, was bereit ist – und was der Kunde geantwortet hat.");
    shot(s, "mau-cj-steps.png", { x: 0.6, y: 2.15, w: 8.3, h: 4.75 }, { caption: "Schritte eines Kunden: Status, Datenprüfung, Inhalt, Feedback-Optionen, Feedback" });
    const st = [["Vorschlag", "EEF0F4", MUTED], ["Bereit zur Ausführung", "E3F4F7", ACCENT], ["Ausgesetzt", "FFF4DB", "8A5A00"], ["Erledigt", "E6F4EA", "2B8A3E"], ["Übersprungen", "EEF0F4", MUTED]];
    s.addText("STATUS", { x: 9.3, y: 2.25, w: 3.4, h: 0.3, fontSize: 10, bold: true, color: MUTED, charSpacing: 2, margin: 0, isTextBox: true, objectName: "status label" });
    st.forEach(([t, fill, color], i) => badge(s, t, { x: 9.3, y: 2.65 + i * 0.45, w: 2.4, fill, color, size: 11 }));
    await features(s, [
      ["alert", "«Daten prüfen» markiert Schritte mit fehlenden Daten als «Datenfehler»"],
      ["star", "Feedback mit Kommentar und 1–5 Sternen; «Kein Feedback» auf einen Blick"],
    ], { x: 9.3, y: 5.15, w: 3.45, rowH: 0.85, size: 13 });
    s.addNotes("«Erledigt» bereitet den Inhalt für den Kunden auf und speichert ihn – so ist nachvollziehbar, was der Kunde bekommen hat.");
  }
  {
    const s = content("Kunden Journeys", "04 · Kunden Journeys", "Ausführen – mit einem Klick, nach Bestätigung", "Alle Schritte «Bereit zur Ausführung» gehen an das System ihrer Aktion: Druckerei, Kundencenter, E-Mail-Versand.");
    shot(s, "mau-execute.png", { x: 0.6, y: 2.2, w: 6.0, h: 3.4 }, { caption: "Bestätigung: wie viele Schritte an welche Aktion gehen" });
    const flow = [["Bereit", "E3F4F7", ACCENT], ["Senden", "FDECEC", RED], ["Aktion", "EEF0F4", INK], ["Erledigt", "E6F4EA", "2B8A3E"]];
    flow.forEach(([t, fill, color], i) => {
      badge(s, t, { x: 0.6 + i * 1.55, y: 6.15, w: 1.35, fill, color, size: 10.5 });
      if (i < flow.length - 1) s.addText("→", { x: 0.6 + i * 1.55 + 1.33, y: 6.13, w: 0.24, h: 0.34, fontSize: 13, color: MUTED, align: "center", margin: 0, isTextBox: true, objectName: `exec arrow ${i}` });
    });
    await card(s, { x: 7.1, y: 2.25, w: 5.65, h: 1.4, ic: "send", compact: true, title: "Inhalt fertig aufbereitet", text: "Pro Schritt ein JSON mit Kunde, Inhalt, Feedback-Optionen und der Rückmelde-Adresse." });
    await card(s, { x: 7.1, y: 3.85, w: 5.65, h: 1.4, ic: "shield", compact: true, title: "Nichts Halbfertiges", text: "Fehlen Daten, bleibt der Schritt zurück – kein Brief mit leeren Platzhaltern." });
    await card(s, { x: 7.1, y: 5.45, w: 5.65, h: 1.4, ic: "checklist", compact: true, title: "Ergebnis pro Schritt", text: "Erfolg → «Erledigt»; Fehler werden beim Schritt vermerkt und können erneut gesendet werden." });
    s.addNotes("Der rote Knopf ist bewusst rot: Er wirkt nach aussen. Deshalb zeigt der Dialog zuerst, was passieren wird – erst «Senden» schickt ab.");
  }
  {
    const s = content("Kunden Journeys", "04 · Kunden Journeys", "Das Feedback kommt zurück – automatisch", "Das ausführende System meldet die Antwort des Kunden mit dem API-Schlüssel seiner Aktion.");
    shot(s, "mau-api.png", { x: 0.6, y: 2.15, w: 6.3, h: 4.75 }, { caption: "«API» pro Schritt: Aufruf der Aktion und Feedback setzen, zum Kopieren" });
    shot(s, "mau-actions.png", { x: 7.25, y: 2.15, w: 5.5, h: 2.3 }, { caption: "Administration → Aktionen: API-Schlüssel pro Aktion" });
    await features(s, [
      ["key", "Schlüssel pro Aktion, nur einmal angezeigt, nur als Hash gespeichert"],
      ["shield", "Gilt nur für Schritte der eigenen Aktion – sonst nichts"],
      ["refresh", "Neu erzeugen oder widerrufen mit einem Klick"],
    ], { x: 7.25, y: 4.95, w: 5.5, rowH: 0.62, size: 13.5 });
    s.addNotes("Damit schliesst sich der Kreis: Selektion, Journey, Ausführen – und die Antwort des Kunden landet beim richtigen Schritt.");
  }
  {
    const s = content("Kunden Journeys", "04 · Kunden Journeys", "Feedback direkt vom Kunden – in Ihrem Branding", "Pro Schritt wählbar: Das Zielsystem verarbeitet das Feedback – oder der Kunde antwortet selbst auf einer Seite von nexusMAUT.");
    shot(s, "mau-feedback-page.png", { x: 0.6, y: 2.15, w: 5.9, h: 4.75 }, { caption: "Die Feedback-Seite des Kunden – ohne Anmeldung, im Branding" });
    shot(s, "mau-branding.png", { x: 6.85, y: 2.15, w: 5.9, h: 2.55 }, { caption: "Administration → Branding: Schrift, Farben, Kopf- und Fusszeile" });
    await features(s, [
      ["message", "Antwort per Knopf, Kommentar und 1–5 Sterne – landet direkt beim Schritt"],
      ["lock", "Signierter Link pro Schritt, nicht erratbar; erlischt bei Abbruch"],
      ["steps", "Schalter «Feedback durch nexus verarbeiten» pro Journey-Schritt"],
    ], { x: 6.85, y: 5.0, w: 5.9, rowH: 0.62, size: 13.5 });
    s.addNotes("Der Link steht in den Kunden Journeys beim Schritt – das ausführende System kann ihn dem Kunden schicken. Sendet der Kunde erneut, ersetzt das sein früheres Feedback.");
  }
  {
    const s = content("Kunden Journeys", "04 · Kunden Journeys", "Events: Journeys aus Ereignissen", "Ein Trigger-Service meldet, wen es betrifft – etwa auslaufende Hypotheken. Ein Klick startet die passende Journey.");
    shot(s, "mau-event.png", { x: 0.6, y: 2.15, w: 7.6, h: 4.75 }, { caption: "Event «Hypothek läuft in 6 Monaten ab»: letzter Aufruf und «Journeys starten»" });
    await features(s, [
      ["bolt", "Trigger-Service liefert die IDs – Kunde, Position oder Transaktion (ID-Bezug)"],
      ["route", "«Journeys starten» weist die Event-Journey genau diesen Kunden zu"],
      ["shield", "Wer schon aktiv ist, wird übersprungen; unbekannte IDs werden gemeldet"],
      ["dice", "Mock liefert echte IDs – testen, bevor die Schnittstelle steht"],
    ], { x: 8.6, y: 2.3, w: 4.15, rowH: 1.05 });
    s.addNotes("Kampagnen wählen ihre Kunden über Selektionen, Events über die Meldung eines anderen Systems. Das regelmässige automatische Abfragen der Trigger-Services folgt später.");
  }

  // ======== 05 Kundenpotenziale ========
  pres.addSection({ title: "Kundenpotenziale" });
  {
    const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Kundenpotenziale" });
    s.addText("05 · KUNDENPOTENZIALE", { placeholder: "eyebrow" });
    s.addText("Kundenpotenziale ausschöpfen", { placeholder: "title" });
    s.addText("Jede Antwort eines Kunden verrät sein nächstes Bedürfnis. nexusMAUT macht daraus eine Liste, mit der Ihr Vertrieb heute arbeiten kann.", { placeholder: "body" });
    const pillars = [
      ["message", "Zuhören", "Jede Antwort zählt – aus dem Kundencenter oder direkt vom Kunden."],
      ["eye", "Erkennen", "Wer will mehr, wer gerade nicht? Positiv und Negativ auf einen Blick."],
      ["trend", "Handeln", "Nachfassen, solange das Interesse frisch ist – ein Klick zum Kunden."],
    ];
    for (const [i, [ic, t, d]] of pillars.entries()) {
      const y = 1.3 + i * 1.65;
      s.addShape("rect", { x: 8.0, y, w: 4.75, h: 1.45, fill: { color: "171B2D" }, line: { color: i === 2 ? "3BC9DB" : "262B42", width: i === 2 ? 1.5 : 0.75 }, objectName: `pillar ${t}` });
      s.addImage({ data: await icon(ic, { bg: i === 2 ? ACCENT : "262B42" }), x: 8.25, y: y + 0.3, w: 0.55, h: 0.55, altText: "", objectName: `pillar icon ${t}` });
      s.addText(`${i + 1}  ${t}`, { x: 9.0, y: y + 0.2, w: 3.6, h: 0.4, fontSize: 17, bold: true, color: "FFFFFF", margin: 0, isTextBox: true, objectName: `pillar title ${t}` });
      s.addText(d, { x: 9.0, y: y + 0.62, w: 3.6, h: 0.7, fontSize: 12.5, color: "C9CDDA", valign: "top", margin: 0, isTextBox: true, objectName: `pillar text ${t}` });
    }
    s.addText("Mehr Abschlüsse mit den Kunden, die Sie schon haben", { x: 0.7, y: 6.55, w: 7, h: 0.35, fontSize: 13, color: "9AA0B8", margin: 0, isTextBox: true, objectName: "potential tagline" });
    s.addNotes("Bestehende Kunden sind die günstigste Quelle für neues Geschäft. Die Frage ist nicht, ob sie Bedürfnisse haben, sondern ob man sie rechtzeitig bemerkt. Jede Antwort auf einen Brief, einen Anruf oder eine Einladung ist ein solches Signal – nexusMAUT sorgt dafür, dass keines verloren geht.");
  }
  {
    const s = content("Kundenpotenziale", "05 · Kundenpotenziale", "Wo heute Geschäft wartet", "Feedback Mgt sammelt die Antworten aller Kunden – die Chancen auf der einen, die Absagen auf der anderen Seite.");
    shot(s, "mau-feedback-mgt.png", { x: 0.6, y: 2.15, w: 7.9, h: 4.75 }, { caption: "Kunden Journeys → Feedback Mgt → Positiv: Leads, Chancen, Interesse" });
    await features(s, [
      ["trend", "Positiv: Termin vereinbart, Offerte gewünscht, Interesse – die Arbeitsliste für den Vertrieb"],
      ["calendar", "Das Neueste zuerst: nachfassen, solange das Interesse frisch ist"],
      ["shield", "Negativ: wer jetzt nicht will, wird nicht bedrängt – «Kein Interesse aktuell» kommt später wieder"],
      ["route", "Ein Klick führt zur Journey des Kunden – der nächste Schritt ist schon da"],
    ], { x: 8.9, y: 2.3, w: 3.85, rowH: 1.1, size: 13.5 });
    s.addNotes("Hier sieht der Vertrieb jeden Morgen, wo Abschlüsse warten: Wer einen Termin will, wer eine Offerte erwartet, wer Interesse gezeigt hat. Und ebenso wichtig: wen man gerade in Ruhe lassen sollte.");
  }
  {
    const s = content("Kundenpotenziale", "05 · Kundenpotenziale", "Den ganzen Kunden sehen – nicht nur eine Kampagne", "Bei jedem Kunden zeigt ▲ / ▼, wie er auf Ihre Angebote reagiert hat – über alle Journeys hinweg.");
    shot(s, "mau-customer-feedbacks.png", { x: 0.6, y: 2.15, w: 7.3, h: 4.75 }, { caption: "Ein Klick auf ▲ / ▼: alle Antworten eines Kunden, positiv und negativ" });
    await features(s, [
      ["users", "Eine Antwort aus der Willkommens-Journey zählt auch in der Anlageberatung"],
      ["coins", "Cross-Selling dort, wo Interesse da ist: der Kunde mit Lead für Fonds bekommt die Fonds-Einladung"],
      ["eye", "Absagen respektieren: weniger Streuverlust, zufriedenere Kunden"],
      ["star", "Bewertung und Kommentar zeigen, wie warm der Kontakt wirklich ist"],
    ], { x: 8.3, y: 2.3, w: 4.45, rowH: 1.1, size: 13.5 });
    s.addNotes("Kampagnen denken in Zielgruppen – Kunden denken nicht in Kampagnen. Wer in der Willkommens-Journey einen Termin wollte und in der Anlageberatung eine Offerte, ist ein heisser Kontakt; wer zweimal abgesagt hat, braucht gerade keine dritte Einladung.");
  }

  // ======== Vertrauen ========
  pres.addSection({ title: "Vertrauen" });
  {
    const s = content("Vertrauen", "Anmeldung und Rollen", "Eigene Anmeldung oder Single Sign-on", "Die Administration wählt: E-Mail und Passwort direkt in nexusMAUT – oder nexusIdentity für alle nexus-Apps.");
    shot(s, "mau-auth.png", { x: 0.6, y: 2.15, w: 6.6, h: 2.6 }, { caption: "Administration → Anmeldung: ein Schalter" });
    await card(s, { x: 7.6, y: 2.25, w: 5.15, h: 1.4, ic: "lock", compact: true, title: "Eigene Anmeldung", text: "Passwörter als scrypt-Hash, «Passwort vergessen» per E-Mail, Schutz vor Passwort-Raten." });
    await card(s, { x: 7.6, y: 3.85, w: 5.15, h: 1.4, ic: "key", compact: true, title: "nexusIdentity", text: "OpenID Connect mit PKCE – ein Konto für alle nexus-Anwendungen." });
    await card(s, { x: 7.6, y: 5.45, w: 5.15, h: 1.4, ic: "users", compact: true, title: "Rollen in nexusMAUT", text: "Redaktion arbeitet mit Kunden und Journeys, Admins richten das Modell ein." });
    await card(s, { x: 0.6, y: 5.45, w: 6.6, h: 1.4, ic: "shield", compact: true, title: "Schutz vor Aussperren", text: "Umschalten nur mit eigenem Passwort bzw. konfiguriertem nexusIdentity." });
    s.addNotes("Neue Konten warten, bis ein Admin ihnen eine Rolle gibt. Die erste Person, die sich anmeldet, wird Admin.");
  }
  {
    const s = content("Vertrauen", "Nachvollziehbar", "Jede Änderung im Logfile", "Wer hat was wann geändert – mit dem Wert vorher und nachher. Für Administratoren, mit Filtern.");
    shot(s, "mau-logfile.png", { x: 0.6, y: 2.15, w: 8.2, h: 4.75 }, { caption: "Administration → Logfile" });
    await features(s, [
      ["checklist", "Angelegt, geändert (Feld: vorher → nachher), gelöscht – für alle Bereiche"],
      ["send", "Auch «Ausführen», «Daten prüfen», Uploads und gestartete Journeys"],
      ["lock", "Passwörter und Schlüssel erscheinen nie – nur, dass sie geändert wurden"],
      ["filter", "Filter nach Bereich, Benutzer, Aktion, Zeitraum und Objekt"],
    ], { x: 9.2, y: 2.3, w: 3.55, rowH: 1.05, size: 13.5 });
    s.addNotes("Das Logfile entsteht automatisch bei jeder Änderung über die Anwendung – es muss nichts eingerichtet werden.");
  }
  {
    const s = content("Vertrauen", "Sicherheit", "Kundendaten in sicheren Händen", "Daten in Frankfurt, Rechte auf dem Server, nur das Nötige gespeichert.");
    const sec = [
      ["shield", "Daten in Frankfurt (EU)", "Anwendung bei Vercel und Datenbank bei MongoDB Atlas – beide in Frankfurt."],
      ["lock", "Verschlüsselt", "Nur HTTPS. Passwörter, Sitzungen und API-Schlüssel nur als Hash, SMTP-Passwort mit AES-256."],
      ["users", "Rechte auf dem Server", "Jede Anfrage wird gegen die Rolle geprüft – ein ausgeblendeter Knopf ist nie der einzige Schutz."],
      ["eye", "Kein Tracking", "Keine Analyse- oder Werbe-Cookies – nur das Anmelde-Cookie."],
      ["server", "Aufrufe auf dem Server", "Services und Aktionen ruft der Server auf; die Adressen legen nur Admins fest."],
      ["checklist", "Impressum und Datenschutz", "Transparent auf der Website: welche Daten, welche Anbieter, welche Rechte."],
    ];
    for (const [i, [ic, t, d]] of sec.entries()) await card(s, { x: 0.6 + (i % 3) * 4.1, y: 2.3 + Math.floor(i / 3) * 2.3, w: 3.9, h: 2.1, ic, title: t, text: d });
    s.addNotes("Details stehen in der Datenschutzerklärung unter /impressum#datenschutz.");
  }
  {
    const s = content("Vertrauen", "Technologie", "Mit KI entwickelt, auf modernem Fundament", "nexusMAUT entstand vollständig mit Claude Code – von Anforderungen in Alltagssprache bis zu getesteten Funktionen.");
    const cols = [
      ["route", "Entwicklung", ["Anforderungen auf Deutsch", "Funktionen in Stunden statt Wochen", "Dokumentiert für die nächste Änderung (CLAUDE.md)"]],
      ["layers", "Frontend", ["Next.js 16 · App Router", "React 19 · TypeScript", "CSS ohne UI-Bibliothek"]],
      ["server", "Backend & Daten", ["Next.js Route Handlers", "MongoDB · Zod", "OpenID Connect (jose)", "Nodemailer für E-Mails"]],
      ["shield", "Betrieb", ["Vercel, Frankfurt", "MongoDB Atlas, Frankfurt", "Deployment bei jedem Push"]],
    ];
    for (const [i, [ic, t, items]] of cols.entries()) {
      const x = 0.6 + i * 3.08;
      const dark = i === 0;
      s.addShape("rect", { x, y: 2.3, w: 2.9, h: 4.4, fill: { color: dark ? NAVY : LIGHT }, line: { color: dark ? NAVY : LIGHT, width: 0 }, objectName: `stack col ${t}` });
      s.addImage({ data: await icon(ic, dark ? { bg: "FFFFFF", color: NAVY } : {}), x: x + 0.25, y: 2.55, w: 0.48, h: 0.48, altText: "", objectName: `stack icon ${t}` });
      s.addText(t, { x: x + 0.25, y: 3.2, w: 2.4, h: 0.4, fontSize: 16, bold: true, color: dark ? "FFFFFF" : INK, margin: 0, isTextBox: true, objectName: `stack title ${t}` });
      s.addText(items.map((it, j) => ({ text: it, options: { breakLine: j < items.length - 1 } })), { x: x + 0.25, y: 3.75, w: 2.45, h: 2.7, fontSize: 13, color: dark ? "D5D8E3" : "3A4054", valign: "top", paraSpaceAfter: 12, margin: 0, isTextBox: true, objectName: `stack items ${t}` });
    }
    s.addNotes("Verbreitete Standardtechnologie; die KI-gestützte Entwicklung macht Änderungen schnell und hält die Dokumentation aktuell.");
  }

  // ======== Abschluss ========
  pres.addSection({ title: "Abschluss" });
  {
    const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Abschluss" });
    s.addText("NEXUSMAUT", { placeholder: "eyebrow" });
    s.addText("Bereit, Ihre Kundenpotenziale auszuschöpfen?", { placeholder: "title" });
    s.addText("nexus-maut.vercel.app – Zielgruppe finden, Kunden begleiten, Chancen nutzen.", { placeholder: "body" });
    s.addText("Entwickelt mit Claude Code · dokumentiert im Code · Daten in Frankfurt (EU)", { x: 0.7, y: 6.55, w: 9, h: 0.35, fontSize: 13, color: "9AA0B8", margin: 0, isTextBox: true, objectName: "closing line" });
    s.addImage({ data: await icon("route", { bg: ACCENT, color: "FFFFFF" }), x: 9.6, y: 2.3, w: 2.4, h: 2.4, altText: "nexusMAUT", objectName: "closing logo" });
    s.addNotes("Nächster Schritt: eine erste Journey mit einer Zielgruppe, die Ihnen heute schon Umsatz verspricht – und nach zwei Wochen in Feedback Mgt nachsehen, wo die Chancen liegen.");
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log(`written ${path.relative(ROOT, OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
