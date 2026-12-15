// Rules for GitHub workflow files (ARCHITECTURE §12), checked line by line so no YAML parser is needed.
// Pure: takes the file text, returns problems; test/scripts/workflows.test.mjs runs it on .github/workflows/.

const SHA = /^[0-9a-f]{40}$/;

// text → [{ line, message }] (line is 1-based; 0 = whole file)
export function checkWorkflow(text) {
  const problems = [];
  const lines = text.split("\n");
  lines.forEach((raw, i) => {
    const line = raw.replace(/(^|\s+)#.*$/, "");
    const uses = /^\s*(?:-\s+)?uses:\s*["']?([^"'\s]+)/.exec(line);
    if (uses && !uses[1].startsWith("./")) {
      const ref = uses[1].split("@")[1] ?? "";
      if (!SHA.test(ref))
        problems.push({ line: i + 1, message: `action not pinned to a commit SHA: ${uses[1]}` });
    }
    if (/\bpull_request_target\b/.test(line)) {
      problems.push({ line: i + 1, message: "pull_request_target is not allowed" });
    }
    if (/^\s*persist-credentials:\s*true\b/.test(line)) {
      problems.push({ line: i + 1, message: "persist-credentials must be false" });
    }
    if (/\bnpm (ci|install|i)\b/.test(line) && !line.includes("--ignore-scripts")) {
      problems.push({ line: i + 1, message: "npm install without --ignore-scripts" });
    }
    if (/actions\/checkout@/.test(line) && !persistsFalse(lines, i)) {
      problems.push({ line: i + 1, message: "actions/checkout needs persist-credentials: false" });
    }
  });
  if (!/^permissions:/m.test(text)) problems.push({ line: 0, message: "top-level permissions: missing" });
  if (/^permissions:\s*write-all/m.test(text)) problems.push({ line: 0, message: "permissions: write-all" });
  for (const i of topLevelWrites(lines)) {
    problems.push({
      line: i + 1,
      message: "write permission at top level: grant it in the job that needs it",
    });
  }
  return problems;
}

// Indexes of `x: write` lines inside the top-level `permissions:` block; every job would inherit them
function topLevelWrites(lines) {
  const start = lines.findIndex((l) => /^permissions:\s*$/.test(l));
  if (start < 0) return [];
  const hits = [];
  for (let j = start + 1; j < lines.length && (lines[j] === "" || /^\s/.test(lines[j])); j++) {
    if (/:\s*write\b/.test(lines[j].replace(/\s#.*$/, ""))) hits.push(j);
  }
  return hits;
}

// Looks into the `with:` block of the checkout step (lines indented deeper than the `uses:` line's step)
function persistsFalse(lines, usesIndex) {
  const indent = lines[usesIndex].search(/\S/);
  for (let j = usesIndex + 1; j < lines.length; j++) {
    const l = lines[j];
    if (l.trim() === "") continue;
    const ind = l.search(/\S/);
    if (ind < indent || (ind === indent && l.trimStart().startsWith("-"))) break;
    if (/^\s*persist-credentials:\s*false\b/.test(l)) return true;
  }
  return false;
}
