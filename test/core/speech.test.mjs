import assert from "node:assert/strict";
import { test } from "node:test";
import { isSpeechRate, pickVoice, SPEECH_RATE, slowerRate, speechText } from "../../src/core/speech.js";

const voice = (lang, extra = {}) => ({ name: lang, lang, localService: true, default: false, ...extra });

test("pickVoice: exact locale before same language, browser default first", () => {
  const mx = voice("es-MX");
  const es = voice("es-ES");
  const esDefault = voice("es-ES", { name: "default", default: true });
  assert.equal(pickVoice([mx, es], "es-ES"), es);
  assert.equal(pickVoice([mx, es, esDefault], "es-ES"), esDefault);
  assert.equal(pickVoice([mx], "es-ES"), mx);
  assert.equal(pickVoice([voice("en-GB")], "es-ES"), null);
});

test("pickVoice: tolerant of case and underscores (Android reports es_ES)", () => {
  const v = voice("es_es");
  assert.equal(pickVoice([v], "es-ES"), v);
  assert.equal(pickVoice([voice("EN-gb")], "en-GB").lang, "EN-gb");
});

test("pickVoice: online voices only when allowed", () => {
  const online = voice("es-ES", { localService: false });
  assert.equal(pickVoice([online], "es-ES"), null);
  assert.equal(pickVoice([online], "es-ES", true), online);
  // undefined localService (some browsers) counts as on the device
  const unknown = voice("es-ES", { localService: undefined });
  assert.equal(pickVoice([online, unknown], "es-ES"), unknown);
});

test("pickVoice: bad input gives null", () => {
  assert.equal(pickVoice(undefined, "es-ES"), null);
  assert.equal(pickVoice([voice("es-ES")], ""), null);
  assert.equal(pickVoice([null, voice("de-DE")], "es"), null);
});

test("isSpeechRate: whole steps between min and max", () => {
  for (const ok of [0.5, 0.7000000000000001, 1, 1.2, 1.5]) assert.ok(isSpeechRate(ok), String(ok));
  for (const bad of [0.4, 1.6, 1.05, NaN, Infinity, "1", null]) assert.ok(!isSpeechRate(bad), String(bad));
  assert.ok(isSpeechRate(SPEECH_RATE.default));
});

test("speechText: first non-empty form of a list", () => {
  assert.equal(speechText("hola"), "hola");
  assert.equal(speechText(["  el coche ", "el carro"]), "el coche");
  assert.equal(speechText(["", "uno"]), "uno");
  assert.equal(speechText(undefined), "");
  assert.equal(speechText([]), "");
});

test("slowerRate goes three steps down, not below the minimum, and stays a slider value", () => {
  assert.equal(slowerRate(1), 0.7);
  assert.equal(slowerRate(1.5), 1.2);
  assert.equal(slowerRate(0.7), 0.5);
  assert.equal(slowerRate(0.5), 0.5);
  assert.equal(slowerRate(undefined), 0.7);
  for (const rate of [0.5, 0.6, 0.8, 1.1, 1.3]) assert.ok(isSpeechRate(slowerRate(rate)));
});
