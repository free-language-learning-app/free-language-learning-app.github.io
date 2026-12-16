// Tests for src/core/app-config.js (ARCHITECTURE §14).
import assert from "node:assert/strict";
import { test } from "node:test";
import { donateLinks, httpsUrl, repositoryFile } from "../../src/core/app-config.js";

test("httpsUrl keeps plain https links only", () => {
  assert.equal(httpsUrl("https://paypal.me/someone"), "https://paypal.me/someone");
  assert.equal(httpsUrl("http://paypal.me/someone"), null);
  assert.equal(httpsUrl("javascript:alert(1)"), null);
  assert.equal(httpsUrl("data:text/html,x"), null);
  assert.equal(httpsUrl("https://user:pw@example.org/"), null);
  assert.equal(httpsUrl("paypal.me/someone"), null);
  assert.equal(httpsUrl(42), null);
  assert.equal(httpsUrl(undefined), null);
});

test("donateLinks lists valid links in file order and drops the rest", () => {
  const config = {
    donate: { paypal: "https://paypal.me/a", other: "javascript:x", kofi: "https://ko-fi.com/a" },
  };
  assert.deepEqual(donateLinks(config), [
    { id: "paypal", url: "https://paypal.me/a" },
    { id: "kofi", url: "https://ko-fi.com/a" },
  ]);
  assert.deepEqual(donateLinks({}), []);
  assert.deepEqual(donateLinks({ donate: ["https://paypal.me/a"] }), []);
  assert.deepEqual(donateLinks(null), []);
});

test("repositoryFile points at the file on main", () => {
  const repo = "https://github.com/org/repo";
  assert.equal(repositoryFile({ repository: repo }, "PRIVACY.md"), `${repo}/blob/main/PRIVACY.md`);
  assert.equal(repositoryFile({ repository: `${repo}/` }, "PRIVACY.md"), `${repo}/blob/main/PRIVACY.md`);
  assert.equal(repositoryFile({ repository: "ftp://x" }, "PRIVACY.md"), null);
  assert.equal(repositoryFile({}, "PRIVACY.md"), null);
});
