import assert from "node:assert/strict";
import test from "node:test";
import {
  BACKUP_MAX_BYTES,
  BackupError,
  backupFileName,
  backupReminderDue,
  checkBackupReminder,
  createBackup,
  learnedWords,
  parseBackup,
  restoreBackup,
} from "../../src/core/backup.js";
import { createMemoryStorage } from "../../src/core/storage/memory.js";

const now = new Date("2026-12-16T10:00:00Z");
const realStorage = () => ({ ...createMemoryStorage(), persistent: true });
const state = (box) => ({ box, due: "2026-12-20", seen: 3, right: 2, wrong: 1, lastResult: "right" });

async function filled() {
  const s = realStorage();
  await s.put("settings", "me", { theme: "dark", installed: true, course: { id: "es", from: "de" } });
  await s.put("courses", "es", { level: "A1", createdAt: "2026-12-01T00:00:00.000Z" });
  await s.put("progress", "es/hola", state(2));
  await s.put("days", "2026-12-15", { xp: 10 });
  await s.put("notes", "es/hola", { mnemonic: "Holla die Waldfee" });
  await s.put("packs", "language/es", { version: "1.0.0" });
  await s.put("meta", "db", { persistAskedAt: "2026-12-01T00:00:00.000Z" });
  return s;
}

const code = (c) => (e) => e instanceof BackupError && e.code === c;

test("createBackup → parseBackup → restoreBackup round trip", async () => {
  const source = await filled();
  const backup = await createBackup(source, { appVersion: "0.21.0", now });
  assert.equal(backup.format, "flla-backup");
  assert.equal(backup.stores.packs, undefined, "device stores stay out");
  assert.equal(backup.stores.meta, undefined);
  assert.equal((await source.get("meta", "db")).lastBackup, now.toISOString());
  assert.equal((await source.get("meta", "db")).persistAskedAt, "2026-12-01T00:00:00.000Z");

  const target = realStorage();
  await target.put("progress", "es/adios", state(1));
  await target.put("settings", "me", { theme: "light", installed: false });
  await target.put("packs", "language/en", { version: "2.0.0" });
  await restoreBackup(target, parseBackup(JSON.stringify(backup)));

  assert.equal(await target.get("progress", "es/adios"), undefined, "old progress is replaced");
  assert.deepEqual(await target.get("progress", "es/hola"), state(2));
  assert.deepEqual(await target.get("notes", "es/hola"), { mnemonic: "Holla die Waldfee" });
  assert.equal((await target.get("courses", "es")).level, "A1");
  const me = await target.get("settings", "me");
  assert.equal(me.theme, "dark");
  assert.equal(me.installed, false, "installed belongs to the device");
  assert.deepEqual(await target.get("packs", "language/en"), { version: "2.0.0" });
});

test("parseBackup refuses wrong files with a code", () => {
  assert.throws(() => parseBackup("{"), code("notJson"));
  assert.throws(() => parseBackup('{"format":"other"}'), code("notBackup"));
  assert.throws(() => parseBackup("[]"), code("notBackup"));
  assert.throws(() => parseBackup('{"format":"flla-backup","version":2,"stores":{}}'), code("newer"));
  assert.throws(() => parseBackup('{"format":"flla-backup","version":0,"stores":{}}'), code("invalid"));
  assert.throws(() => parseBackup('{"format":"flla-backup","version":1}'), code("invalid"));
  assert.throws(() => parseBackup(" ".repeat(BACKUP_MAX_BYTES + 1)), code("tooLarge"));
});

test("parseBackup checks keys and values per store", () => {
  const file = (stores) => JSON.stringify({ format: "flla-backup", version: 1, stores });
  assert.throws(() => parseBackup(file({ progress: {} })), code("invalid"));
  assert.throws(
    () => parseBackup(file({ progress: [{ key: "no-slash", value: state(1) }] })),
    code("invalid"),
  );
  assert.throws(() => parseBackup(file({ progress: [{ key: "es/a", value: 3 }] })), code("invalid"));
  assert.throws(() => parseBackup(file({ days: [{ key: "yesterday", value: {} }] })), code("invalid"));
  assert.throws(() => parseBackup(file({ settings: [{ key: "other", value: {} }] })), code("invalid"));
  assert.throws(
    () => parseBackup(file({ notes: [{ key: "no-slash", value: { mnemonic: "hi" } }] })),
    code("invalid"),
  );
  assert.throws(
    () => parseBackup(file({ notes: [{ key: "es/a", value: { mnemonic: "   " } }] })),
    code("invalid"),
  );
  const dup = [
    { key: "es/a", value: state(1) },
    { key: "es/a", value: state(2) },
  ];
  assert.throws(() => parseBackup(file({ progress: dup })), code("invalid"));

  const { stores } = parseBackup(
    file({
      progress: [{ key: "es/a", value: { box: 99, seen: -1, extra: "x" } }],
      settings: [{ key: "me", value: { theme: "neon", foo: 1 } }],
      packs: [{ key: "ignored", value: {} }],
    }),
  );
  assert.deepEqual(stores.progress[0].value, {
    box: 0,
    due: null,
    seen: 0,
    right: 0,
    wrong: 0,
    lastResult: null,
  });
  assert.equal(stores.settings[0].value.theme, "system");
  assert.equal(stores.settings[0].value.foo, undefined);
  assert.equal(stores.packs, undefined);
  assert.deepEqual(stores.days, []);
  assert.deepEqual(stores.notes, []);
});

test("backupFileName uses the day", () => {
  assert.equal(backupFileName(now), "flla-backup-2026-12-16.json");
});

test("backupReminderDue: 20 words, then every 30 days after a backup or reminder", () => {
  const day = (d) => new Date(now.getTime() - d * 86_400_000).toISOString();
  assert.equal(backupReminderDue({ learned: 19, now }), false);
  assert.equal(backupReminderDue({ learned: 20, now }), true);
  assert.equal(backupReminderDue({ learned: 20, lastBackup: day(29), now }), false);
  assert.equal(backupReminderDue({ learned: 20, lastBackup: day(30), now }), true);
  assert.equal(backupReminderDue({ learned: 20, lastBackup: day(40), remindedAt: day(3), now }), false);
  assert.equal(backupReminderDue({ learned: 20, lastBackup: "garbage", now }), true);
});

test("checkBackupReminder remembers the reminder and skips memory storage", async () => {
  const s = realStorage();
  for (let i = 0; i < 20; i++) await s.put("progress", `es/w${i}`, state(1));
  await s.put("progress", "es/new", state(0));
  assert.equal(learnedWords(await s.getAll("progress")), 20);
  assert.equal(await checkBackupReminder(s, now), true);
  assert.equal(await checkBackupReminder(s, now), false, "once per 30 days");
  assert.equal(await checkBackupReminder(createMemoryStorage(), now), false);
});
