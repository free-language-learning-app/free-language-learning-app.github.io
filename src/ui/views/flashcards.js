// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Flashcard session (ARCHITECTURE §8): the card shows the term; tapping the card or Space turns it over,
// back and forth as often as the learner likes. The logic is core/leitner.js; this file draws and stores.
// Four actions, each a swipe (core/swipe.js), a button at the card's edge and a key, also before the card
// was turned: towards "Good" (→) = knew it, towards "Again" (←) = not yet, up (↑) = read the term and its
// example aloud (when the device has a voice for it), down (↓) = take the last rating back.
// Cards rated "again" come back at the end of the session, so each one ends on a "good".
// A rated card flies off, and the next one comes in after LEAVE_MS (no motion with reduced motion).

import { recordExercise, restoreProgress, saveProgress, undoExercise } from "../../core/learner-store.js";
import { rateFlashcard } from "../../core/leitner.js";
import { MNEMONIC_MAX_LENGTH, normalizeMnemonic, saveMnemonic } from "../../core/notes.js";
import { speechText } from "../../core/speech.js";
import { releaseSpeed, swipeAction, swipeDirection } from "../../core/swipe.js";
import { trackCelebrations } from "../celebrate.js";
import { showConfetti } from "../confetti.js";
import { el } from "../dom.js";
import { gestureHelp } from "../gesture-help.js";
import { goalLine } from "../goal.js";
import { coach } from "../react.js";
import { playSound } from "../sound.js";
import { speak, stopSpeaking, voiceFor, watchVoices } from "../speech.js";

const list = (value) => [value ?? []].flat().join(", ");
const answerText = (card, from) => list(card.tr?.[from]);
// From the release of a rated card until the next one comes in (ms); the flight itself is shorter (CSS)
const LEAVE_MS = 500;

// main: where the session draws; session: { packId, locale, from, cards, progress (Map), mnemonics (Map), pack };
// onEnd(): back to the course. Returns the cleanup (removes the key handler).
export function flashcardSession(main, ctx, session, onEnd) {
  const { t, storage } = ctx;
  const queue = [...session.cards];
  const mnemonics = session.mnemonics ?? new Map();
  let index = 0;
  // revealed: the answer was seen at least once, so the card may be rated; back: which side faces up
  let flipped = false;
  // The newest write to `days`: the end screen shows the daily goal once it is saved
  let lastDay = Promise.resolve(null);
  // Rank, stickers and goal before the first rating, for the celebration at the end (D70)
  const celebrate = trackCelebrations(ctx, session.pack, session.from, session.progress);
  let back = false;
  // A drag that ends on the card must not also count as a tap that turns it
  let dragged = false;
  // Ratings of this session, newest last, so a swipe down can take them back:
  // { card, before (progress before), knew, isNew, at (time of the rating) }
  const history = [];
  // While a rated card flies off, nothing else may happen to it
  let leaving = 0;

  const counter = el("p", {
    class: "muted flash-counter",
    "aria-live": "polite",
  });
  // Known / again in this session; the symbols are for the eye, the label for screen readers
  const tallySeen = el("span", { "aria-hidden": "true" });
  const tallyHeard = el("span", { class: "visually-hidden" });
  const tally = el("p", { class: "flash-tally" }, tallySeen, tallyHeard);
  const helpButton = el(
    "button",
    {
      type: "button",
      class: "flash-tool",
      "aria-label": t("learn.gestures"),
      title: t("learn.gestures"),
      onclick: () => gestureHelp(t),
    },
    el("span", { "aria-hidden": "true" }, "?"),
  );
  const bar = el(
    "div",
    { class: "flash-bar" },
    counter,
    tally,
    el("div", { class: "flash-tools" }, helpButton),
  );
  // Both sides sit in one button, so the whole card turns it over. Buttons hold phrasing content only: spans.
  const term = el("span", { class: "flash-term", lang: session.locale });
  const backTerm = el("span", { class: "flash-term", lang: session.locale });
  const answer = el("span", { class: "flash-answer" });
  const front = el(
    "span",
    { class: "card flash-face flash-front" },
    term,
    el("span", { class: "muted flash-flip-hint" }, t("learn.flipHint")),
  );
  const reverse = el(
    "span",
    { class: "card flash-face flash-back", "aria-hidden": "true" },
    backTerm,
    answer,
  );
  const flipButton = el(
    "button",
    { type: "button", class: "flash-flip", onclick: onCardClick },
    front,
    reverse,
  );
  // The answer is announced when it turns up; aria-live on a node that exists from the start
  const announce = el("p", { class: "visually-hidden", "aria-live": "polite" });
  // Only for "Done" at the end: while rating, the edge buttons do the job
  const actions = el("div", { class: "flash-actions" });
  const card = el("section", { class: "flashcard", "aria-label": t("learn.title") }, flipButton, announce);
  // What each swipe does, as buttons at the card's four edges: tap them instead of swiping, or reach them
  // by keyboard and screen reader (WCAG 2.5.1). Logical sides: "Good" sits at the inline end, as the
  // swipe does (core/swipe.js). The one the card is dragged towards lights up.
  // Outside the card button: a button may not hold another one.
  const edge = (action, symbol, label, onclick) =>
    el(
      "button",
      {
        type: "button",
        class: `flash-edge flash-edge--${action}`,
        "aria-label": label,
        title: label,
        onclick,
      },
      el("span", { "aria-hidden": "true" }, symbol),
    );
  const edges = {
    good: edge("good", "✓", t("learn.good"), () => rate(true)),
    again: edge("again", "↻", t("learn.again"), () => rate(false)),
    // Hidden until the device has a voice for the language (§3)
    listen: edge("listen", "🔊", t("learn.listen"), () => listenAll()),
    undo: edge("undo", "↶", t("learn.undo"), () => undo()),
  };
  const stage = el("div", { class: "flash-stage" }, card, Object.values(edges));
  const mascot = coach(ctx);
  function point(action) {
    for (const [name, node] of Object.entries(edges)) node.classList.toggle("active", name === action);
  }
  // Shown only on touch screens (CSS)
  const swipeHint = el("p", { class: "muted flash-swipe-hint", hidden: true }, t("learn.swipeHint"));
  // Personal mnemonic field (D95): sits outside the flip button (valid HTML, no nested controls) and
  // appears only while the card back faces up. Auto-saves to IndexedDB store `notes`.
  const mnemonicInputId = "flash-mnemonic-input";
  const mnemonicStatus = el("span", { class: "muted flash-mnemonic-status", "aria-live": "polite" });
  const mnemonicInput = el("input", {
    id: mnemonicInputId,
    type: "text",
    class: "flash-mnemonic-input",
    maxlength: String(MNEMONIC_MAX_LENGTH),
    placeholder: t("learn.mnemonicPlaceholder"),
    lang: session.from,
    autocomplete: "off",
  });
  const mnemonicBox = el(
    "div",
    { class: "flash-mnemonic-box", hidden: true },
    el(
      "div",
      { class: "flash-mnemonic-head" },
      el("label", { class: "muted flash-mnemonic-label", for: mnemonicInputId }, t("learn.mnemonicLabel")),
      mnemonicStatus,
    ),
    mnemonicInput,
  );
  let pendingNote = null;
  let statusTimer = 0;

  function commitMnemonic(cardId, rawText, announceSave) {
    const clean = normalizeMnemonic(rawText);
    const prev = mnemonics.get(cardId) ?? "";
    if (clean === prev) return;
    if (clean) mnemonics.set(cardId, clean);
    else mnemonics.delete(cardId);
    saveMnemonic(storage, session.packId, cardId, clean).catch((error) => console.warn("notes:", error));
    if (announceSave && queue[index]?.id === cardId) {
      mnemonicStatus.textContent = clean ? t("learn.mnemonicSaved") : t("learn.mnemonicCleared");
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => {
        mnemonicStatus.textContent = "";
      }, 2000);
    }
  }

  function flushMnemonic(announceSave = false) {
    if (!pendingNote) return;
    clearTimeout(pendingNote.timer);
    const { cardId, text } = pendingNote;
    pendingNote = null;
    commitMnemonic(cardId, text, announceSave);
  }

  mnemonicInput.addEventListener("input", () => {
    const current = queue[index];
    if (!current) return;
    if (pendingNote && pendingNote.cardId !== current.id) flushMnemonic(false);
    else if (pendingNote) clearTimeout(pendingNote.timer);
    const cardId = current.id;
    const text = mnemonicInput.value;
    pendingNote = {
      cardId,
      text,
      timer: setTimeout(() => {
        pendingNote = null;
        commitMnemonic(cardId, text, true);
      }, 350),
    };
  });
  mnemonicInput.addEventListener("blur", () => {
    flushMnemonic(true);
    const current = queue[index];
    if (current) mnemonicInput.value = mnemonics.get(current.id) ?? "";
  });
  mnemonicInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      flushMnemonic(true);
      mnemonicInput.blur();
    }
  });

  function updateTally() {
    const good = history.filter((h) => h.knew).length;
    const again = history.length - good;
    tallySeen.textContent = t("learn.tally", { good, again });
    tallyHeard.textContent = t("learn.tallyLabel", { good, again });
    edges.undo.disabled = history.length === 0;
  }

  function show() {
    flushMnemonic(false);
    const current = queue[index];
    flipped = false;
    updateTally();
    turn(false);
    counter.textContent = t("learn.progress", {
      done: index + 1,
      total: queue.length,
    });
    term.textContent = list(current.term);
    backTerm.textContent = term.textContent;
    answer.replaceChildren();
    swipeHint.hidden = false;
    stopSpeaking();
    updateListen();
    flipButton.focus();
  }

  // Shows one side; the other is hidden from screen readers, which ignore backface-visibility
  function turn(toBack) {
    if (!toBack) flushMnemonic(false);
    back = toBack;
    card.classList.toggle("turned", back);
    front.setAttribute("aria-hidden", String(back));
    reverse.setAttribute("aria-hidden", String(!back));
    const current = queue[index];
    mnemonicBox.hidden = !back || !current;
    if (back && current) {
      mnemonicInput.value = mnemonics.get(current.id) ?? "";
      mnemonicStatus.textContent = "";
    }
    announce.textContent = back ? `${backTerm.textContent}: ${answer.textContent}` : "";
  }

  // The voice list can arrive late or change
  function updateListen() {
    edges.listen.hidden = !voiceFor(ctx.settings, session.locale);
  }
  const stopWatching = watchVoices(updateListen);

  function onCardClick() {
    if (dragged) {
      dragged = false;
      return;
    }
    if (!flipped) reveal();
    else turn(!back);
  }

  function reveal() {
    if (flipped) return;
    flipped = true;
    const current = queue[index];
    const example = current.example;
    answer.replaceChildren(
      el("span", { class: "flash-translation", lang: session.from }, answerText(current, session.from)),
      example?.text
        ? el(
            "span",
            { class: "flash-example muted" },
            el("span", { lang: session.locale }, example.text),
            example.tr?.[session.from]
              ? el("span", { lang: session.from }, ` – ${example.tr[session.from]}`)
              : null,
          )
        : null,
    );
    turn(true);
  }

  // Term and example in one go, so the second does not cut off the first
  function listenAll() {
    const current = queue[index];
    const text = [speechText(current?.term), speechText(current?.example?.text)].filter(Boolean).join(". ");
    speak(ctx.settings, session.locale, text);
  }

  // A card may be rated before it was turned (swipe, edge button or arrow key)
  function rate(knew) {
    if (leaving || index >= queue.length) return;
    flushMnemonic(false);
    const current = queue[index];
    const before = session.progress.get(current.id);
    const at = new Date();
    const state = rateFlashcard(before, knew, at);
    session.progress.set(current.id, state);
    // A failed write costs this one rating after a restart; the session goes on
    saveProgress(storage, session.packId, current.id, state).catch((error) =>
      console.warn("progress:", error),
    );
    // "Knew it" counts as right, "didn't know" as a reviewed card (D62)
    history.push({ card: current, before, knew, isNew: !before?.seen, at });
    lastDay = recordExercise(
      storage,
      at,
      knew ? "right" : "wrong",
      ctx.settings.dailyGoal,
      !before?.seen,
    ).catch((error) => {
      console.warn("days:", error);
      return null;
    });
    if (!knew) queue.push(current);
    mascot.feel(knew ? "right" : "wrong");
    index++;
    // The last rating gets the end-of-session tone instead, so the two do not overlap
    const more = index < queue.length;
    if (more) playSound(ctx.settings, knew ? "right" : "wrong");
    updateTally();
    // The card flies towards the side it was rated to: "Good" sits on the right, left in RTL
    const rtl = document.documentElement.dir === "rtl";
    leave(knew !== rtl ? 1 : -1, more ? show : finish);
  }

  // side: 1 = off to the right, -1 = to the left. Then `next` draws what comes after it.
  function leave(side, next) {
    stopSpeaking();
    if (still?.matches) {
      drag(0, 0);
      next();
      return;
    }
    card.style.setProperty("--fly-x", `${side * 130}%`);
    card.style.setProperty("--fly-r", `${side * 15}deg`);
    card.classList.remove("dragging");
    card.classList.add("flying");
    leaving = setTimeout(() => {
      leaving = 0;
      card.classList.remove("flying");
      drag(0, 0);
      // The new card comes in front side up at once: no turning back during the entrance
      card.classList.add("entering");
      card.addEventListener("animationend", () => card.classList.remove("entering"), { once: true });
      next();
    }, LEAVE_MS);
  }

  // Swipe down: the newest rating goes, its card comes back front side up, as if never rated
  function undo() {
    if (leaving || index >= queue.length || history.length === 0) return;
    flushMnemonic(false);
    const last = history.pop();
    const { card: previous, before, knew, isNew, at } = last;
    if (before) session.progress.set(previous.id, before);
    else session.progress.delete(previous.id);
    restoreProgress(storage, session.packId, previous.id, before ?? null).catch((error) =>
      console.warn("progress:", error),
    );
    lastDay = undoExercise(storage, at, knew ? "right" : "wrong", isNew).catch((error) => {
      console.warn("days:", error);
      return null;
    });
    // Ratings are taken back newest first, so an "again" copy of this card is the queue's last one
    if (!knew) queue.pop();
    mascot.undo();
    index--;
    show();
    announce.textContent = t("learn.undone");
  }

  function finish() {
    cleanup();
    // After the first finished session the data is worth keeping: ask the browser not to evict it (§7)
    ctx.persist?.().catch(() => {});
    counter.textContent = "";
    swipeHint.hidden = true;
    mnemonicBox.hidden = true;
    bar.querySelector(".flash-tools").hidden = true;
    for (const node of Object.values(edges)) node.hidden = true;
    card.classList.remove("turned");
    const message = el("p", { class: "card flash-done" }, t("learn.allDone"));
    card.replaceChildren(message);
    // Calm mode (D65): no goal line, no confetti; the session itself was recorded as usual
    if (!ctx.settings.calmMode) {
      lastDay.then((day) => {
        const line = goalLine(t, day, ctx.settings.dailyGoal);
        if (line) message.after(line);
      });
      celebrate.end(lastDay).then((box) => box && card.after(box));
      showConfetti(main, ctx.confetti);
    }
    playSound(ctx.settings, "done");
    const done = el(
      "button",
      { type: "button", class: "button flash-button", onclick: onEnd },
      t("common.done"),
    );
    actions.replaceChildren(done);
    done.focus();
  }

  // Space turns the card, ← / → rate, ↑ listens, ↓ takes back (§8). Keys on a focused button or link
  // keep their own meaning.
  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || leaving || index >= queue.length) return;
    if (document.querySelector("dialog[open]")) return;
    // Never steal keys (Space, Arrows) while typing in a form field such as the mnemonic input
    if (event.target instanceof Element && event.target.closest("input, textarea, select")) return;
    const onControl =
      event.target instanceof Element && event.target.closest("button, a, input, select, textarea");
    if (event.key === " " && !onControl) {
      event.preventDefault();
      if (flipped) turn(!back);
      else reveal();
    } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      // In right-to-left layouts the arrows swap, as the buttons do
      const rtl = document.documentElement.dir === "rtl";
      event.preventDefault();
      rate((event.key === "ArrowRight") !== rtl);
    } else if (event.key === "ArrowUp" && !onControl) {
      event.preventDefault();
      listenAll();
    } else if (event.key === "ArrowDown" && !onControl) {
      event.preventDefault();
      undo();
    }
  }
  document.addEventListener("keydown", onKey);

  // Swipe (§8): the card follows the finger unless the learner asked for reduced motion; up and down
  // it only moves a little, as a hint that something will happen
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let start = null;
  function drag(dx, dy) {
    if (still?.matches) return;
    for (const [name, value] of [
      ["--swipe-x", dx],
      ["--swipe-y", dy * 0.3],
    ]) {
      if (value) card.style.setProperty(name, `${value}px`);
      else card.style.removeProperty(name);
    }
    card.classList.toggle("dragging", Boolean(dx || dy));
  }
  function onPointerDown(event) {
    dragged = false;
    if (leaving || index >= queue.length || !event.isPrimary || event.button !== 0) return;
    start = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      id: event.pointerId,
    };
    start.samples = [{ x: event.clientX, y: event.clientY, t: event.timeStamp }];
  }
  // The recent positions give the speed at release (core/swipe.js); older ones are dropped
  function sample(event) {
    start.samples.push({ x: event.clientX, y: event.clientY, t: event.timeStamp });
    while (start.samples.length > 2 && event.timeStamp - start.samples[1].t > 200) start.samples.shift();
  }
  function onPointerMove(event) {
    if (!start || event.pointerId !== start.id) return;
    sample(event);
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.hypot(dx, dy) > 8) dragged = true;
    if (Math.abs(dx) > Math.abs(dy)) drag(dx, 0);
    else drag(0, dy);
    // The symbol lights up once the move clearly goes one way; diagonal moves light nothing
    const way =
      Math.hypot(dx, dy) < 24
        ? null
        : Math.abs(dx) >= Math.abs(dy) * 1.5
          ? dx > 0
            ? "right"
            : "left"
          : Math.abs(dy) >= Math.abs(dx) * 1.5
            ? dy > 0
              ? "down"
              : "up"
            : null;
    point(swipeAction(way, document.documentElement.dir === "rtl"));
  }
  function onPointerUp(event) {
    if (!start || event.pointerId !== start.id) return;
    sample(event);
    const box = card.getBoundingClientRect();
    const direction = swipeDirection({
      dx: event.clientX - start.x,
      dy: event.clientY - start.y,
      ms: event.timeStamp - start.time,
      width: box.width,
      height: box.height,
      speed: releaseSpeed(start.samples, "x"),
      speedY: releaseSpeed(start.samples, "y"),
    });
    start = null;
    point(null);
    const action = swipeAction(direction, document.documentElement.dir === "rtl");
    // A rated card flies off from where the finger left it; everything else springs back
    if (action !== "good" && action !== "again") drag(0, 0);
    if (action === "good" || action === "again") rate(action === "good");
    else if (action === "listen") listenAll();
    else if (action === "undo") undo();
  }
  function onPointerCancel() {
    start = null;
    point(null);
    drag(0, 0);
  }
  card.addEventListener("pointerdown", onPointerDown);
  card.addEventListener("pointermove", onPointerMove);
  card.addEventListener("pointerup", onPointerUp);
  card.addEventListener("pointercancel", onPointerCancel);

  function cleanup() {
    flushMnemonic(false);
    clearTimeout(statusTimer);
    clearTimeout(leaving);
    leaving = 0;
    stopWatching();
    stopSpeaking();
    document.removeEventListener("keydown", onKey);
    card.removeEventListener("pointerdown", onPointerDown);
    card.removeEventListener("pointermove", onPointerMove);
    card.removeEventListener("pointerup", onPointerUp);
    card.removeEventListener("pointercancel", onPointerCancel);
  }

  // The card sits in the middle of the free space below the bar, the mascot right above it
  main.replaceChildren(
    el(
      "div",
      { class: "flash-session" },
      el("h1", { tabindex: -1 }, t("learn.title")),
      bar,
      el("div", { class: "flash-center" }, mascot.node, stage, mnemonicBox, swipeHint),
      actions,
    ),
  );
  show();
  return cleanup;
}
