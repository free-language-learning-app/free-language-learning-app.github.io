// Flashcard session (ARCHITECTURE §8): the card shows the term, "Show answer" (or Space) flips it, then
// "Again" (←) or "Good" (→) rates it. The logic is core/leitner.js; this file only draws and stores.
// Cards rated "again" come back at the end of the session, so each one ends on a "good".

import { saveProgress } from "../../core/learner-store.js";
import { rateFlashcard } from "../../core/leitner.js";
import { el } from "../dom.js";

const answerText = (card, from) => [card.tr?.[from] ?? []].flat().join(", ");

// main: where the session draws; session: { packId, locale, from, cards, progress (Map) };
// onEnd(): back to the course. Returns the cleanup (removes the key handler).
export function flashcardSession(main, ctx, session, onEnd) {
  const { t, storage } = ctx;
  const queue = [...session.cards];
  let index = 0;
  let flipped = false;

  const counter = el("p", {
    class: "muted flash-counter",
    "aria-live": "polite",
  });
  const term = el("p", { class: "flash-term", lang: session.locale });
  // The answer is announced when it appears; aria-live on a node that exists from the start
  const answer = el("div", { class: "flash-answer", "aria-live": "polite" });
  const actions = el("div", { class: "flash-actions" });
  const card = el("section", { class: "card flashcard", "aria-label": t("learn.title") }, term, answer);

  function show() {
    const current = queue[index];
    flipped = false;
    counter.textContent = t("learn.progress", {
      done: index + 1,
      total: queue.length,
    });
    term.textContent = current.term;
    answer.replaceChildren();
    const flip = el(
      "button",
      { type: "button", class: "button flash-button", onclick: reveal },
      t("learn.showAnswer"),
    );
    actions.replaceChildren(flip);
    flip.focus();
  }

  function reveal() {
    if (flipped) return;
    flipped = true;
    const current = queue[index];
    const example = current.example;
    answer.replaceChildren(
      el("p", { class: "flash-translation", lang: session.from }, answerText(current, session.from)),
      example?.text
        ? el(
            "p",
            { class: "flash-example muted" },
            el("span", { lang: session.locale }, example.text),
            example.tr?.[session.from]
              ? el("span", { lang: session.from }, ` – ${example.tr[session.from]}`)
              : null,
          )
        : null,
    );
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
    good.focus();
  }

  function rate(knew) {
    if (!flipped) return;
    const current = queue[index];
    const state = rateFlashcard(session.progress.get(current.id), knew, new Date());
    session.progress.set(current.id, state);
    // A failed write costs this one rating after a restart; the session goes on
    saveProgress(storage, session.packId, current.id, state).catch((error) =>
      console.warn("progress:", error),
    );
    if (!knew) queue.push(current);
    index++;
    if (index < queue.length) show();
    else finish();
  }

  function finish() {
    document.removeEventListener("keydown", onKey);
    // After the first finished session the data is worth keeping: ask the browser not to evict it (§7)
    ctx.persist?.().catch(() => {});
    counter.textContent = "";
    card.replaceChildren(el("p", { class: "flash-done" }, t("learn.allDone")));
    const done = el(
      "button",
      { type: "button", class: "button flash-button", onclick: onEnd },
      t("common.done"),
    );
    actions.replaceChildren(done);
    done.focus();
  }

  // Space flips, ← / → rate (§8). Keys on a focused button or link keep their own meaning.
  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const onControl =
      event.target instanceof Element && event.target.closest("button, a, input, select, textarea");
    if (event.key === " " && !flipped && !onControl) {
      event.preventDefault();
      reveal();
    } else if (flipped && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
      // In right-to-left layouts the arrows swap, as the buttons do
      const rtl = document.documentElement.dir === "rtl";
      event.preventDefault();
      rate((event.key === "ArrowRight") !== rtl);
    }
  }
  document.addEventListener("keydown", onKey);

  main.replaceChildren(el("h1", { tabindex: -1 }, t("learn.title")), counter, card, actions);
  show();
  return () => document.removeEventListener("keydown", onKey);
}
