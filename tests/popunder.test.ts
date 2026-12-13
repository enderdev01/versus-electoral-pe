import assert from "node:assert/strict";
import test from "node:test";
import { hasPopunder, SITE_WIDE_POPUNDER_END } from "../src/lib/popunder";

const during = SITE_WIDE_POPUNDER_END - 1;
const after = SITE_WIDE_POPUNDER_END;

test("covers the whole site during the trial, except the donation page", () => {
  for (const path of ["/", "/versus", "/candidato/x", "/alcaldes", "/alcaldes/x"]) {
    assert.equal(hasPopunder(path, during), true, path);
  }
  assert.equal(hasPopunder("/apoyanos", during), false);
});

test("goes back to the mayor routes only when the trial ends", () => {
  for (const path of ["/alcaldes", "/alcaldes/versus", "/alcaldes/distrito/ate"]) {
    assert.equal(hasPopunder(path, after), true, path);
  }
  for (const path of ["/", "/versus", "/candidato/x", "/apoyanos", "/alcaldes-otra"]) {
    assert.equal(hasPopunder(path, after), false, path);
  }
});
