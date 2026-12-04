import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { ClassicLevel } from "classic-level";

const PACK_NAMES = [
  "dragon-classes",
  "dragon-species",
  "dragon-features",
  "dragon-voice",
  "dragon-shens-arts",
  "dragon-items",
  "dragon-spells"
];

describe("LevelDB Compendium Packs", () => {
  it("loads all 7 packs with valid items and resolves all advancement UUIDs", async () => {
    const allUuids = new Set();
    const docsByPack = {};

    for (const pack of PACK_NAMES) {
      const db = new ClassicLevel(path.resolve("packs", pack), {
        keyEncoding: "utf8",
        valueEncoding: "json"
      });
      await db.open();
      docsByPack[pack] = [];
      for await (const [key, val] of db.iterator()) {
        assert.match(key, /^!items![A-Za-z0-9]{16}$/);
        assert.equal(key, `!items!${val._id}`);
        assert.ok(val.img && val.img.length > 0, `${val.name} in ${pack} should have a non-empty img`);
        allUuids.add(`Compendium.dragon-module.${pack}.Item.${val._id}`);
        docsByPack[pack].push(val);
      }
      await db.close();
      assert.ok(docsByPack[pack].length > 0, `${pack} should not be empty`);
    }

    // Verify all ItemGrant / ItemChoice UUIDs resolve
    for (const pack of ["dragon-classes", "dragon-species"]) {
      for (const doc of docsByPack[pack]) {
        for (const adv of Object.values(doc.system?.advancement ?? {})) {
          for (const entry of adv.configuration?.items ?? []) {
            assert.ok(allUuids.has(entry.uuid), `Missing ItemGrant UUID ${entry.uuid} in ${doc.name}`);
          }
          for (const entry of adv.configuration?.pool ?? []) {
            assert.ok(allUuids.has(entry.uuid), `Missing ItemChoice UUID ${entry.uuid} in ${doc.name}`);
          }
        }
      }
    }
  });
});
