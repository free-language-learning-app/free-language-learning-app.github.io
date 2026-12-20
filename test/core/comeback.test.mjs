// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COMEBACK_AFTER_DAYS,
  COMEBACK_SIZE,
  inactiveDays,
  MAX_SPREAD_DAYS,
  selectComeback,
  spreadBacklog,
} from "../../src/core/comeback.js";

const now = new Date(2026, 11, 20, 12); // 2026-12-20
const today = "2026-12-20";

const makeCards = (n) => Array.from({ length: n }, (_, i) => ({ id: `c${i + 1}`, term: `w${i + 1}` }));
const state = (over = {}) => ({
  box: 2,
  due: "2026-12-10",
  seen: 3,
  right: 3,
  wrong: 0,
  lastResult: "right",
  ...over,
});

describe("inactiveDays", () => {
  it("returns 0 on first visit or when today is already active", () => {
    assert.equal(inactiveDays([], today), 0);
    assert.equal(inactiveDays(null, today), 0);
    assert.equal(inactiveDays(["2026-12-01", today], today), 0);
  });

  it("counts calendar days since the latest active day before today", () => {
    assert.equal(inactiveDays(["2026-12-15"], today), 5);
    assert.equal(inactiveDays(["2026-12-01", "2026-12-16"], today), 4);
    assert.equal(inactiveDays(["2026-12-10", "2026-12-25", "invalid"], today), 10);
  });
});

describe("spreadBacklog", () => {
  it("returns empty updates for no remaining cards", () => {
    assert.deepEqual(spreadBacklog([], today), { updates: [], days: 0 });
  });

  it("spreads backlog evenly starting tomorrow with urgent cards first", () => {
    const remaining = [
      { card: { id: "high" }, state: state({ box: 4, due: "2026-12-15", lastResult: "right" }) },
      { card: { id: "wrong" }, state: state({ box: 1, due: "2026-12-18", lastResult: "wrong" }) },
      { card: { id: "low" }, state: state({ box: 0, due: "2026-12-12", lastResult: "right" }) },
      { card: { id: "mid" }, state: state({ box: 2, due: "2026-12-14", lastResult: "right" }) },
    ];
    const { updates, days } = spreadBacklog(remaining, today, { perDay: 2 });
    assert.equal(days, 2);
    assert.deepEqual(
      updates.map((u) => [u.id, u.state.due]),
      [
        ["wrong", "2026-12-21"],
        ["low", "2026-12-21"],
        ["mid", "2026-12-22"],
        ["high", "2026-12-22"],
      ],
    );
    // Boxes and stats stay untouched
    assert.equal(updates[0].state.box, 1);
    assert.equal(updates[0].state.lastResult, "wrong");
  });

  it("caps spread window at MAX_SPREAD_DAYS for very large backlogs", () => {
    const remaining = Array.from({ length: 280 }, (_, i) => ({
      card: { id: `c${i}` },
      state: state({ box: i % 5 }),
    }));
    const { updates, days } = spreadBacklog(remaining, today);
    assert.equal(days, MAX_SPREAD_DAYS);
    assert.equal(updates.length, 280);
    const uniqueDays = new Set(updates.map((u) => u.state.due));
    assert.equal(uniqueDays.size, MAX_SPREAD_DAYS);
    assert.ok(!uniqueDays.has(today));
  });
});

describe("selectComeback", () => {
  it("returns null when inactive < COMEBACK_AFTER_DAYS, already active today, or no due cards", () => {
    const cards = makeCards(5);
    const progress = new Map(cards.map((c) => [c.id, state()]));
    assert.equal(COMEBACK_AFTER_DAYS, 5);
    assert.equal(selectComeback(cards, progress, ["2026-12-16"], now), null); // 4 days
    assert.equal(selectComeback(cards, progress, ["2026-12-10", today], now), null); // active today
    assert.equal(selectComeback(cards, new Map(), ["2026-12-10"], now), null); // no due cards
    const future = new Map(cards.map((c) => [c.id, state({ due: "2026-12-25" })]));
    assert.equal(selectComeback(cards, future, ["2026-12-10"], now), null); // none due today
  });

  it("triggers after 5 inactive days, picks up to 10 most familiar due cards, and spreads the rest", () => {
    const cards = makeCards(25);
    const progress = new Map();
    // 10 very familiar (box 4, 0 wrong), 10 medium (box 1), 3 missed last, 2 fresh (no progress)
    for (let i = 0; i < 10; i++) {
      progress.set(cards[i].id, state({ box: 4, right: 6, wrong: 0, lastResult: "right" }));
    }
    for (let i = 10; i < 20; i++) {
      progress.set(cards[i].id, state({ box: 1, right: 1, wrong: 1, lastResult: "right" }));
    }
    for (let i = 20; i < 23; i++) {
      progress.set(cards[i].id, state({ box: 0, right: 0, wrong: 3, lastResult: "wrong" }));
    }

    const plan = selectComeback(cards, progress, ["2026-12-15"], now);
    assert.ok(plan);
    assert.equal(plan.away, 5);
    assert.equal(plan.cards.length, COMEBACK_SIZE);
    assert.equal(plan.dueTotal, 23);
    assert.equal(plan.remaining, 13);
    assert.equal(plan.spreadDays, 2);
    assert.equal(plan.updates.length, 13);
    // All 10 picked cards are the familiar box-4 ones
    assert.deepEqual(
      plan.cards.map((c) => c.id),
      cards.slice(0, 10).map((c) => c.id),
    );
    // None of the picked cards are in updates, and all updates are due after today
    const pickedIds = new Set(plan.cards.map((c) => c.id));
    for (const u of plan.updates) {
      assert.ok(!pickedIds.has(u.id));
      assert.ok(u.state.due > today);
    }
  });

  it("handles fewer than 10 due cards without padding fresh cards", () => {
    const cards = makeCards(10);
    const progress = new Map(cards.slice(0, 4).map((c) => [c.id, state()]));
    const plan = selectComeback(cards, progress, ["2026-12-01"], now);
    assert.ok(plan);
    assert.equal(plan.cards.length, 4);
    assert.equal(plan.remaining, 0);
    assert.equal(plan.spreadDays, 0);
    assert.deepEqual(plan.updates, []);
  });
});
