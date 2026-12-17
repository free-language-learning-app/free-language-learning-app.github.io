// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// el(tag, props, ...children): the only way the app builds DOM. Text goes in as text nodes, never as
// markup (ARCHITECTURE §12: no innerHTML & co.).
//   props: class, dataset {…}, on<Event> handlers, true → empty attribute, false/null/undefined → skipped
//   children: nodes, strings, numbers, arrays (flattened); null/undefined/false are skipped

// A URL attribute must never run script, whatever ends up in it
const URL_ATTRS = new Set(["href", "src", "action", "formaction"]);
const UNSAFE_URL = /^\s*(javascript|data|vbscript):/i;

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith("on")) {
      if (typeof value !== "function") throw new TypeError(`el: ${key} needs a function`);
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === "class") node.className = value;
    else if (key === "dataset") Object.assign(node.dataset, value);
    else {
      if (URL_ATTRS.has(key) && UNSAFE_URL.test(String(value))) throw new TypeError(`el: unsafe ${key}`);
      node.setAttribute(key, value === true ? "" : String(value));
    }
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : String(child));
  }
  return node;
}

// Leaves the app, so the referrer and the opener stay behind (§12)
export const outLink = (href, text, props = {}) =>
  el("a", { ...props, href, rel: "noopener noreferrer" }, text);
