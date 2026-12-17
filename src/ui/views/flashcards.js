// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Flashcard session (ARCHITECTURE §8): the card shows the term; tapping the card, "Show answer" or Space
// turns it over, and it turns back and forth as often as the learner likes. Once the answer has been seen,
// "Again" (←) or "Good" (→) rates it. The logic is core/leitner.js; this file only draws and stores.
// Cards rated "again" come back at the end of the session, so each one ends on a "good".
// On touch screens a revealed card can also be swiped towards the button it means (core/swipe.js).
// "Listen" reads the term (and, once turned, the example) aloud when the device has a voice for it (§8).

import { recordExercise, saveProgress } from "../../core/learner-store.js";
import { rateFlashcard } from "../../core/leitner.js";
import { speechText } from "../../core/speech.js";
import { releaseSpeed, swipeDirection, swipeRating } from "../../core/swipe.js";
import { trackCelebrations } from "../celebrate.js";
import { showConfetti } from "../confetti.js";
import { el } from "../dom.js";
import { goalLine } from "../goal.js";
import { playSound } from "../sound.js";
import { speak, stopSpeaking, voiceFor, watchVoices } from "../speech.js";

const list = (value) => [value ?? []].flat().join(", ");
const answerText = (card, from) => list(card.tr?.[from]);

// main: where the session draws; session: { packId, locale, from, cards, progress (Map), pack };
// onEnd(): back to the course. Returns the cleanup (removes the key handler).
export function flashcardSession(main, ctx, session, onEnd) {
  const { t, storage } = ctx;
  const queue = [...session.cards];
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

  const counter = el("p", {
    class: "muted flash-counter",
    "aria-live": "polite",
  });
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
  const actions = el("div", { class: "flash-actions" });
  // Outside the card button: a button may not hold another one. Hidden until a voice is known (§3).
  // name: the full accessible name when the visible label is short (it contains the label, WCAG 2.5.3)
  const listenButton = (label, text, name) =>
    el(
      "button",
      {
        type: "button",
        class: "button secondary flash-listen",
        "aria-label": name,
        onclick: () => speak(ctx.settings, session.locale, speechText(text())),
      },
      el("span", { "aria-hidden": "true" }, "🔊"),
      el("span", {}, label),
    );
  const listenTerm = listenButton(t("learn.listen"), () => queue[index]?.term);
  const listenExample = listenButton(
    t("learn.example"),
    () => queue[index]?.example?.text,
    t("learn.listenExample"),
  );
  const listen = el("div", { class: "flash-listen-row", hidden: true }, listenTerm, listenExample);
  const card = el(
    "section",
    { class: "flashcard", "aria-label": t("learn.title") },
    flipButton,
    listen,
    announce,
  );
  // Shown only on touch screens (CSS); the buttons stay the main path and work everywhere
  const swipeHint = el("p", { class: "muted flash-swipe-hint", hidden: true }, t("learn.swipeHint"));

  function show() {
    const current = queue[index];
    flipped = false;
    turn(false);
    counter.textContent = t("learn.progress", {
      done: index + 1,
      total: queue.length,
    });
    term.textContent = list(current.term);
    backTerm.textContent = term.textContent;
    answer.replaceChildren();
    swipeHint.hidden = true;
    stopSpeaking();
    updateListen();
    const flip = el(
      "button",
      { type: "button", class: "button flash-button", onclick: reveal },
      t("learn.showAnswer"),
    );
    actions.replaceChildren(flip);
    flip.focus();
  }

  // Shows one side; the other is hidden from screen readers, which ignore backface-visibility
  function turn(toBack) {
    back = toBack;
    card.classList.toggle("turned", back);
    front.setAttribute("aria-hidden", String(back));
    reverse.setAttribute("aria-hidden", String(!back));
    announce.textContent = back ? `${backTerm.textContent}: ${answer.textContent}` : "";
  }

  // The voice list can arrive late or change; the example button only once the example is visible
  function updateListen() {
    listen.hidden = !voiceFor(ctx.settings, session.locale);
    listenExample.hidden = !(flipped && speechText(queue[index]?.example?.text));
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
    updateListen();
    const good = el(
      "button",
      {
        type: "button",
        class: "button flash-button",
        onclick: () => rate(true),
      },
      t("learn.good"),
    );
    actions.replaceChildren(
      el(
        "button",
        {
          type: "button",
          class: "button secondary flash-button",
          onclick: () => rate(false),
        },
        t("learn.again"),
      ),
      good,
    );
    swipeHint.hidden = false;
    good.focus();
  }

  function rate(knew) {
    if (!flipped) return;
    const current = queue[index];
    const before = session.progress.get(current.id);
    const state = rateFlashcard(before, knew, new Date());
    session.progress.set(current.id, state);
    // A failed write costs this one rating after a restart; the session goes on
    saveProgress(storage, session.packId, current.id, state).catch((error) =>
      console.warn("progress:", error),
    );
    // "Knew it" counts as right, "didn't know" as a reviewed card (D62)
    lastDay = recordExercise(
      storage,
      new Date(),
      knew ? "right" : "wrong",
      ctx.settings.dailyGoal,
      !before?.seen,
    ).catch((error) => {
      console.warn("days:", error);
      return null;
    });
    if (!knew) queue.push(current);
    index++;
    // The last rating gets the end-of-session tone instead, so the two do not overlap
    if (index < queue.length) {
      playSound(ctx.settings, knew ? "right" : "wrong");
      show();
    } else finish();
  }

  function finish() {
    cleanup();
    // After the first finished session the data is worth keeping: ask the browser not to evict it (§7)
    ctx.persist?.().catch(() => {});
    counter.textContent = "";
    swipeHint.hidden = true;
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

  // Space turns the card, ← / → rate (§8). Keys on a focused button or link keep their own meaning.
  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const onControl =
      event.target instanceof Element && event.target.closest("button, a, input, select, textarea");
    if (event.key === " " && !onControl) {
      event.preventDefault();
      if (flipped) turn(!back);
      else reveal();
    } else if (flipped && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
      // In right-to-left layouts the arrows swap, as the buttons do
      const rtl = document.documentElement.dir === "rtl";
      event.preventDefault();
      rate((event.key === "ArrowRight") !== rtl);
    }
  }
  document.addEventListener("keydown", onKey);

  // Swipe (§8): the card follows the finger unless the learner asked for reduced motion
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let start = null;
  function drag(dx) {
    if (still?.matches) return;
    if (dx) card.style.setProperty("--swipe-x", `${dx}px`);
    else card.style.removeProperty("--swipe-x");
    card.classList.toggle("dragging", Boolean(dx));
  }
  function onPointerDown(event) {
    dragged = false;
    if (!flipped || !event.isPrimary || event.button !== 0) return;
    start = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      id: event.pointerId,
    };
    start.samples = [{ x: event.clientX, t: event.timeStamp }];
  }
  // The recent positions give the speed at release (core/swipe.js); older ones are dropped
  function sample(event) {
    start.samples.push({ x: event.clientX, t: event.timeStamp });
    while (start.samples.length > 2 && event.timeStamp - start.samples[1].t > 200) start.samples.shift();
  }
  function onPointerMove(event) {
    if (!start || event.pointerId !== start.id) return;
    sample(event);
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 8) dragged = true;
    if (Math.abs(dx) > Math.abs(event.clientY - start.y)) drag(dx);
  }
  function onPointerUp(event) {
    if (!start || event.pointerId !== start.id) return;
    sample(event);
    const direction = swipeDirection({
      dx: event.clientX - start.x,
      dy: event.clientY - start.y,
      ms: event.timeStamp - start.time,
      width: card.getBoundingClientRect().width,
      speed: releaseSpeed(start.samples),
    });
    start = null;
    drag(0);
    const knew = swipeRating(direction, document.documentElement.dir === "rtl");
    if (knew !== null) rate(knew);
  }
  function onPointerCancel() {
    start = null;
    drag(0);
  }
  card.addEventListener("pointerdown", onPointerDown);
  card.addEventListener("pointermove", onPointerMove);
  card.addEventListener("pointerup", onPointerUp);
  card.addEventListener("pointercancel", onPointerCancel);

  function cleanup() {
    stopWatching();
    stopSpeaking();
    document.removeEventListener("keydown", onKey);
    card.removeEventListener("pointerdown", onPointerDown);
    card.removeEventListener("pointermove", onPointerMove);
    card.removeEventListener("pointerup", onPointerUp);
    card.removeEventListener("pointercancel", onPointerCancel);
  }

  main.replaceChildren(el("h1", { tabindex: -1 }, t("learn.title")), counter, card, actions, swipeHint);
  show();
  return cleanup;
}
