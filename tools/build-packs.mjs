import fs from "node:fs";
import path from "node:path";
import { ClassicLevel } from "classic-level";
import { buildClassesPack } from "./data/classes.mjs";
import { buildSpeciesPack } from "./data/species.mjs";
import { buildFeaturesPack } from "./data/features.mjs";
import { buildShensArtsPack, buildVoicePack } from "./data/voice-and-arts.mjs";
import { buildItemsPack, buildSpellsPack } from "./data/items-and-spells.mjs";

const PACKS = [
  { name: "dragon-classes", build: buildClassesPack },
  { name: "dragon-species", build: buildSpeciesPack },
  { name: "dragon-features", build: buildFeaturesPack },
  { name: "dragon-voice", build: buildVoicePack },
  { name: "dragon-shens-arts", build: buildShensArtsPack },
  { name: "dragon-items", build: buildItemsPack },
  { name: "dragon-spells", build: buildSpellsPack }
];

async function writePack(packName, docs) {
  const packDir = path.resolve("packs", packName);
  fs.rmSync(packDir, { recursive: true, force: true });
  fs.mkdirSync(packDir, { recursive: true });

  const db = new ClassicLevel(packDir, { keyEncoding: "utf8", valueEncoding: "json" });
  await db.open();
  try {
    const batch = db.batch();
    const seenIds = new Set();
    for (const doc of docs) {
      if (seenIds.has(doc._id)) {
        throw new Error(`Duplicate _id ${doc._id} in pack ${packName}`);
      }
      seenIds.add(doc._id);
      batch.put(`!items!${doc._id}`, doc);
    }
    await batch.write();
    console.log(`Built ${packName}: ${docs.length} items`);
  } finally {
    await db.close();
  }
}

async function main() {
  let total = 0;
  for (const pack of PACKS) {
    const docs = pack.build();
    await writePack(pack.name, docs);
    total += docs.length;
  }
  console.log(`Done! Built ${PACKS.length} LevelDB packs (${total} total items).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
