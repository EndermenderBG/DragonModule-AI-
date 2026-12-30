import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("Plutonium 5etools Homebrew JSON", () => {
  it("contains valid _meta, races, classes, subclasses, feats, items, and epic spells", () => {
    const raw = fs.readFileSync(path.resolve("homebrew", "dragonflight-5etools.json"), "utf8");
    const data = JSON.parse(raw);

    assert.equal(data._meta?.sources?.[0]?.json, "Dragonflight");
    assert.ok(data.race.length >= 26, "Should include all 26+ dragon species");
    assert.equal(data.class.length, 2, "Should include Dragon and Great Wyrm classes");
    assert.equal(data.subclass.length, 3, "Should include Arcanist, Knight, Imperator");
    assert.ok(data.classFeature.length >= 30);
    assert.ok(data.subclassFeature.length >= 15);
    assert.ok(data.feat.length >= 70);
    assert.ok(data.item.length >= 15);
    assert.equal(data.spell.length, 18, "Should include all 18 Epic Spells");
  });
});
