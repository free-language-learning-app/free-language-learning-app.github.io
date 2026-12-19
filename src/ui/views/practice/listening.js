// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Listening round in the Practice tab (ARCHITECTURE §8, core/exercises/listening.js): a voice reads a card's
// word, the learner types what they heard; once answered the word and its meaning show. Offered only while
// a voice for the pack locale is allowed (ui/speech.js, §16), so nothing is sent off the device by default.
// The round itself (input, grading, summary) is practice/typed-round.js. No Leitner move (D76).

import { slowerRate } from "../../../core/speech.js";
import { el } from "../../dom.js";
import { speak, stopSpeaking, voiceFor, watchVoices } from "../../speech.js";
import { typedRound } from "./typed-round.js";

// session = { questions (listeningRound), locale (target), from (learner language), keyboard, rules }
export function listeningSession(main, ctx, session) {
  const { t } = ctx;
  let current = null;

  const say = (rate) => {
    if (!current) return;
    const settings = rate === undefined ? ctx.settings : { ...ctx.settings, speechRate: rate };
    speak(settings, session.locale, current.say);
  };
  const button = (label, onclick, extra) =>
    el(
      "button",
      { type: "button", class: `button secondary flash-listen ${extra}`, onclick },
      el("span", { "aria-hidden": "true" }, "🔊"),
      el("span", {}, label),
    );

  const question = el("p", { class: "muted test-question" }, t("listen.question"));
  const replay = el(
    "div",
    { class: "flash-listen-row" },
    button(t("listen.play"), () => say(), "listen-play"),
    button(t("listen.slower"), () => say(slowerRate(ctx.settings.speechRate)), "listen-slower"),
  );
  // Without a voice (it can vanish, e.g. when online voices are switched off) the buttons would be dead
  const noVoice = el("p", { class: "muted", role: "status", hidden: true }, t("listen.noVoice"));
  const solution = el("p", { class: "flash-term listen-solution", lang: session.locale, hidden: true });
  const meaning = el("p", { class: "muted", lang: session.from, hidden: true });

  const updateVoice = () => {
    const ok = Boolean(voiceFor(ctx.settings, session.locale));
    replay.hidden = !ok;
    noVoice.hidden = ok;
  };
  const stopWatching = watchVoices(updateVoice);
  updateVoice();

  return typedRound(main, ctx, session, {
    id: "listen-answer",
    label: t("listen.answer"),
    title: t("listen.title"),
    parts: [question, replay, noVoice, solution, meaning],
    show(q) {
      current = q;
      solution.hidden = true;
      meaning.hidden = true;
      // Start and Next are clicks, so browsers that want a user gesture before speaking allow it
      say();
    },
    accepted: (q) => q.answers,
    reveal(q) {
      solution.textContent = q.say;
      solution.hidden = false;
      meaning.textContent = q.meaning;
      meaning.hidden = q.meaning === "";
    },
    cleanup() {
      stopWatching();
      stopSpeaking();
    },
  });
}
