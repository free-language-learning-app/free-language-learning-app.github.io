// License header of the files under src/ (D55): SPDX id + copyright, only in the sources. The build strips
// whole-line comments (D51), so the shipped files stay as small as before; LICENSE is in the repo.
export const SPDX = "SPDX-License-Identifier: Apache-2.0";
export const COPYRIGHT = "Copyright 2026 The Free Language Learning App contributors";

// Which files get a header: the ones the build strips comments from (JS, CSS)
export const needsHeader = (path) => /\.(m?js|css)$/.test(path);

function headerFor(path) {
  if (path.endsWith(".css")) return `/* ${SPDX} */\n/* ${COPYRIGHT} */\n`;
  return `// ${SPDX}\n// ${COPYRIGHT}\n`;
}

// The SPDX line must be the first line, so a tool or reviewer finds it without parsing
export const hasHeader = (source, path) => source.startsWith(headerFor(path));

// source → source with the header on top; unchanged if it is already there
export function withHeader(source, path) {
  return hasHeader(source, path) ? source : headerFor(path) + source;
}
