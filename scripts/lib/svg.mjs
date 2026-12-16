// SVG allowlist check (pure). Used by agent/svg-check.mjs now and by the pack validator later
// (ARCHITECTURE §12): mascots and icons may only contain harmless drawing elements.
// Deliberately strict and simple: anything unknown is a problem, not a guess.

export const ALLOWED_ELEMENTS = new Set([
  "svg",
  "g",
  "path",
  "circle",
  "ellipse",
  "rect",
  "line",
  "polyline",
  "polygon",
  "defs",
  "title",
  "desc",
  "linearGradient",
  "radialGradient",
  "stop",
  "clipPath",
  "mask",
  "filter",
  "feDropShadow",
  "feGaussianBlur",
  "feOffset",
  "feFlood",
  "feComposite",
  "feMerge",
  "feMergeNode",
  "feColorMatrix",
  "feBlend",
]);

export const ALLOWED_ATTRIBUTES = new Set([
  "xmlns",
  "viewBox",
  "width",
  "height",
  "preserveAspectRatio",
  "id",
  "role",
  "aria-label",
  "aria-labelledby",
  "aria-hidden",
  "focusable",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "fx",
  "fy",
  "d",
  "points",
  "transform",
  "fill",
  "fill-opacity",
  "fill-rule",
  "clip-rule",
  "opacity",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-miterlimit",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-opacity",
  "offset",
  "stop-color",
  "stop-opacity",
  "gradientUnits",
  "gradientTransform",
  "spreadMethod",
  "clip-path",
  "clipPathUnits",
  "mask",
  "maskUnits",
  "maskContentUnits",
  "filter",
  "filterUnits",
  "primitiveUnits",
  "dx",
  "dy",
  "stdDeviation",
  "flood-color",
  "flood-opacity",
  "in",
  "in2",
  "operator",
  "result",
  "values",
  "type",
  "mode",
  "k1",
  "k2",
  "k3",
  "k4",
]);

// Returns { bytes, problems: [text] }
export function checkSvg(text, { maxBytes = 8192 } = {}) {
  const problems = [];
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes > maxBytes) problems.push(`too big: ${bytes} bytes > ${maxBytes}`);
  if (/<!DOCTYPE|<!ENTITY/i.test(text)) problems.push("DOCTYPE/ENTITY not allowed");
  if (/<!\[CDATA\[/i.test(text)) problems.push("CDATA not allowed");
  // Repeat until stable: one pass over "<!<!---->--" would leave a new "<!--" behind
  let body = text;
  for (let before = null; before !== body; ) {
    before = body;
    body = body.replace(/<!--[\s\S]*?-->/g, "");
  }
  body = body.replace(/<\?xml[\s\S]*?\?>/, "");
  if (!/^\s*<svg[\s>]/.test(body)) problems.push("must start with <svg>");

  for (const [, closing, name, attrs] of body.matchAll(/<\s*(\/?)\s*([A-Za-z][\w:.-]*)([^>]*)>/g)) {
    if (!ALLOWED_ELEMENTS.has(name)) problems.push(`element <${name}> not allowed`);
    if (closing) continue;
    const rest = attrs.replace(/([\w:.-]+)\s*=\s*("[^"]*"|'[^']*')/g, (_, attr, quoted) => {
      const value = quoted.slice(1, -1);
      if (!ALLOWED_ATTRIBUTES.has(attr)) problems.push(`attribute ${attr} on <${name}> not allowed`);
      for (const ref of value.matchAll(/url\(\s*([^)]*)\)/gi)) {
        if (!/^['"]?#[\w-]+['"]?$/.test(ref[1].trim()))
          problems.push(`external reference url(${ref[1]}) in ${attr}`);
      }
      if (/javascript:|data:/i.test(value)) problems.push(`script or data URL in ${attr}`);
      return "";
    });
    if (rest.replace("/", "").trim())
      problems.push(`unparsable attributes on <${name}>: ${rest.trim().slice(0, 40)}`);
  }
  return { bytes, problems: [...new Set(problems)] };
}
