// Brandings (Admin → Branding, collection brandingItems): company name, font, header / footer
// (Markdown), primary and secondary colour. Shared by the Admin tab and the server.

/** a font family name – safe to put into CSS */
export const FONT_RE = /^[A-Za-z0-9 -]*$/;

/** suggestions for the font field (free text – any installed or web font) */
export const FONT_SUGGESTIONS = ["Inter", "Arial", "Helvetica", "Verdana", "Roboto", "Open Sans", "Lato", "Source Sans 3", "Georgia", "Times New Roman"];

/** CSS font-family with fallbacks */
export const fontStack = (font: string) => (font && FONT_RE.test(font) ? `"${font}", system-ui, sans-serif` : "system-ui, sans-serif");

/** Readable text colour on a background (#rrggbb): dark on light colours, white on dark ones (WCAG luminance). */
export function textOn(hex: string) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return "#ffffff";
  const lin = (v: string) => {
    const c = parseInt(v, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * lin(m[1]) + 0.7152 * lin(m[2]) + 0.0722 * lin(m[3]);
  // contrast with white vs. with #1f2933 (luminance ≈ 0.022): pick the higher
  return (1.05 / (l + 0.05) >= (l + 0.05) / 0.072 ? "#ffffff" : "#1f2933");
}
