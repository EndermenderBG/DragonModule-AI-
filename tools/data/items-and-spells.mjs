import { makeEquipmentItem, makeFeatItem, makeSaveActivity, makeSpellItem, makeUtilityActivity } from "../lib/item-factory.mjs";

const ITEMS_PACK = "dragon-items";
const SPELLS_PACK = "dragon-spells";

export function buildItemsPack() {
  const items = [];

  // 1. Soul Dolls (Dragon Errata)
  const soulDolls = [
    ["common", "Common", "common", 20, "Single use (disintegrates on revert).", "action"],
    ["uncommon", "Uncommon", "uncommon", 60, "Recovery: 1 day.", "action"],
    ["rare", "Rare", "rare", 150, "Action or Bonus Action. Recovery: 1 hour.", "bonus"],
    ["veryRare", "Very Rare", "veryRare", 350, "Free action. Recovery: 1 minute.", "special"],
    ["legendary", "Legendary", "legendary", Infinity, "Free action. No Stress Threshold; only undone on death. Can contain a Great Wyrm.", "special"]
  ];

  for (const [key, label, rarity, threshold, notes, actType] of soulDolls) {
    items.push(
      makeEquipmentItem({
        pack: ITEMS_PACK,
        key: `soul-doll-${key}`,
        name: `Soul Doll (${label})`,
        description: `<p><em>Requires Attunement (Immortal/Dragon)</em></p><p>Transforms you into a humanoid shape. Loses dragon body features (claws, tails, wings, horns, fangs) while keeping Breath Weapon (Voice) and Spellcasting. Grants Paradigm proficiencies and Extra Attack.</p><p><strong>Stress Threshold:</strong> ${threshold === Infinity ? "None" : threshold}<br>${notes}</p>`,
        img: "icons/commodities/treasure/figurine-idol-gold.webp",
        typeValue: "trinket",
        rarity,
        activities: makeUtilityActivity({
          idSeed: `${ITEMS_PACK}:soul-doll-${key}:act`,
          name: "Toggle Soul Doll Form",
          activation: actType
        }),
        flags: {
          isSoulDollItem: true,
          soulDollRarity: key
        }
      })
    );
  }

  // 2. Dragon Mail (Dragonflight p. 60)
  const mails = [
    ["light", "Light Dragon Mail", "rare", 8000, 20, 18, false, "light"],
    ["medium", "Medium Dragon Mail", "veryRare", 20000, 22, 21, true, "medium"],
    ["heavy", "Heavy Dragon Mail", "legendary", 100000, 24, 24, true, "heavy"],
    ["superHeavy", "Super Heavy Dragon Mail", "artifact", 1000000, 30, 32, true, "heavy"]
  ];
  for (const [key, name, rarity, price, ac, reqStr, stealthDisadv, armorType] of mails) {
    items.push(
      makeEquipmentItem({
        pack: ITEMS_PACK,
        key: `dragon-mail-${key}`,
        name,
        description: `<p>Tailored dragon armor. <strong>AC:</strong> ${ac} | <strong>Required Strength:</strong> ${reqStr}. If Strength is below ${reqStr}, you gain no benefit and your speed is halved.</p>`,
        img: "icons/equipment/chest/breastplate-scale-red.webp",
        typeValue: armorType,
        rarity,
        price,
        attunement: "",
        armorValue: ac,
        strengthReq: reqStr,
        stealthDisadv,
        flags: { dragonMailType: key }
      })
    );
  }

  // 3. Gemstone Hearts (Dragon Errata)
  const hearts = [
    ["common", "Common", "common", "1 Psionic Talent."],
    ["uncommon", "Uncommon", "uncommon", "1 Psionic Discipline, 1 Psionic Talent, 14 Psi-Points, Psi-Limit 3."],
    ["rare", "Rare", "rare", "1 Psionic Discipline, 2 Psionic Talents, 27 Psi-Points, Psi-Limit 5."],
    ["veryRare", "Very Rare", "veryRare", "2 Psionic Disciplines, 3 Psionic Talents, 44 Psi-Points, Psi-Limit 7 (swap 1 discipline in 1 week downtime)."]
  ];
  for (const [key, label, rarity, desc] of hearts) {
    items.push(
      makeEquipmentItem({
        pack: ITEMS_PACK,
        key: `gemstone-heart-${key}`,
        name: `Gemstone Heart (${label})`,
        description: `<p><em>Requires Attunement (Psionically Active)</em></p><p>${desc}</p>`,
        img: "icons/commodities/gems/gem-faceted-radiant-purple.webp",
        rarity
      })
    );
  }

  // 4. Pocket Hoards (Dragon Errata)
  const hoards = [
    ["rare", "Rare", "rare", "150 cubic feet, 1,500 lbs."],
    ["veryRare", "Very Rare", "veryRare", "600 cubic feet, 20,000 lbs."],
    ["legendary", "Legendary", "legendary", "1,000 cubic meters (~35k cu ft), unlimited weight."]
  ];
  for (const [key, label, rarity, desc] of hoards) {
    items.push(
      makeEquipmentItem({
        pack: ITEMS_PACK,
        key: `pocket-hoard-${key}`,
        name: `Pocket Hoard (${label})`,
        description: `<p>Extradimensional hoard gem. Capacity: ${desc}</p>`,
        img: "icons/commodities/gems/gem-rough-gold.webp",
        rarity,
        attunement: ""
      })
    );
  }

  // 5. Dragonforged Wargear & Special Rewards (Dragonflight pp. 82-84)
  for (const [rarity, bonusHit, bonusDmg] of [["rare", 1, 2], ["veryRare", 2, 4], ["legendary", 3, 6]]) {
    items.push(
      makeEquipmentItem({
        pack: ITEMS_PACK,
        key: `wargear-${rarity}`,
        name: `Dragonforged Wargear (+${bonusHit}/+${bonusDmg})`,
        description: `<p><em>Requires Attunement</em></p><p>Bladed metal plates for jaws, claws, or tail. Natural weapon attacks become magical with +${bonusHit} to hit and +${bonusDmg} to damage.</p>`,
        img: "icons/equipment/hand/gauntlet-clawed-steel.webp",
        rarity
      })
    );
  }

  items.push(
    makeEquipmentItem({
      pack: ITEMS_PACK,
      key: "goldstar",
      name: "Goldstar",
      description: "<p><em>Requires Attunement</em></p><p>Action (1/week): divine the largest collection of treasure worth 100+ gp within 10 miles.</p>",
      rarity: "rare"
    }),
    makeEquipmentItem({
      pack: ITEMS_PACK,
      key: "orb-of-change",
      name: "Orb of Change",
      description: "<p>Action: permanently change your dragon species to another species within the same family.</p>",
      rarity: "veryRare",
      attunement: ""
    }),
    makeEquipmentItem({
      pack: ITEMS_PACK,
      key: "man-skin",
      name: "Man-skin",
      description: "<p><em>Requires Attunement</em></p><p>1 minute to don and appear indistinguishable from a specific humanoid species (tears if you take 15 damage).</p>",
      rarity: "uncommon"
    }),
    makeFeatItem({
      pack: ITEMS_PACK,
      key: "arcanist-spell-points-resource",
      name: "Spell Points (Arcanist Resource)",
      description: "<p>Tracks Arcanist Spell Points for Levels 2–30 (including Great Wyrm Epic Spells, Arcane Jaws, and Spellflurry).</p>",
      img: "icons/magic/symbols/runes-star-magenta.webp",
      typeValue: "class",
      uses: { spent: 0, recovery: [{ period: "lr", type: "recoverAll" }], max: "8" },
      flags: { isSpellPointsResource: true }
    })
  );

  return items;
}

export function buildSpellsPack() {
  const specs = [
    ["antimagic-ray", "Antimagic Ray", 1, "abj", 300, "inst", false, "An iron golem's knuckle", "Ends all non-Epic spells and one Tier 1 Epic spell on target (or ability check DC 24/28 for Tier 2/3)."],
    ["catastrophe", "Catastrophe", 1, "nec", 60, "inst", false, "A handful of earth from a dead world", "Melee spell attack: target loses HP instead of regaining HP for 1 min (up to 200 HP, +100 per tier)."],
    ["final-death", "Final Death", 1, "nec", 5, "inst", false, "Two copper coins >1,000 years old", "Touch corpse dead <24h: soul locked away, cannot be returned to life by non-Epic (or non-Deific at Tier 2+) means."],
    ["flash-freeze", "Flash Freeze", 1, "evo", 120, "inst", false, "An ancient shard of ice", "20-ft. radius CON save or 10d10 cold damage (+10d10/tier) and Frozen condition (ice AC 15, 100 HP)."],
    ["hungry-fissure", "Hungry Fissure", 1, "trs", 100, "inst", false, "A fossilized dragon claw", "100-ft. line (30 ft. wide, 50 ft. deep): DEX save or fall in and be trapped underground."],
    ["sonic-boom", "Sonic Boom", 1, "evo", 60, "inst", false, "A storm giant's death rattle", "60-ft. radius CON save or 20d6 thunder damage (+20d6 if enclosed) and blinded & deafened until healed."],
    ["wall-of-dissolution", "Wall of Dissolution", 1, "con", 120, "minute", true, "A vial of fresh black dragon acid", "90x30x5 ft. acid wall: CON save or 12d8 acid damage (double if fail by 5+)."],
    ["caldera", "Caldera", 2, "trs", 120, "minute", true, "An obsidian dragon figurine", "Ten 10-ft. lava cubes: CON save or 20d8 fire (+2d8/turn, max 40d8) and incapacitated. Permanent if concentrated full minute."],
    ["determinism", "Determinism", 2, "div", 120, "minute", true, "A diamond from a parallel universe", "Curse creature: must offer 2 different action types each turn and you choose which it takes (2 WIS saves to end)."],
    ["impossible-labyrinth", "Impossible Labyrinth", 2, "ill", 120, "minute", true, "A goblin king's glove", "120-ft. cube INT save or trapped in impossible corridors, unable to leave space."],
    ["kinetic-control", "Kinetic Control", 2, "trs", 300, "minute", true, "", "Bonus action each turn: STR save or move Gargantuan or smaller creature 120 ft. and restrain."],
    ["megalith", "Megalith", 2, "con", 90, "hour", true, "Rune-inscribed stone by 7 archdruids", "Summon Huge Megalith (AC 23, 230 HP); transfers half damage you take within 90 ft. to it."],
    ["obsidian-tombs", "Obsidian Tombs", 2, "con", 120, "inst", false, "Four obsidian shards", "Four 15-ft. cubes (AC 20, 400 HP): DEX save or encased and suffocating."],
    ["prismatic-deluge", "Prismatic Deluge", 2, "evo", 300, "minute", true, "Glass shard forged by dragonfire", "Rain 2 Colored Globes/turn (Red 120 fire, Orange 80 acid, Yellow 40 lightning+stun, Green 80 poison, Blue 80 cold+0 speed, Indigo petrify, Violet slow)."],
    ["hail-of-deadly-blossoms", "Hail of Deadly Blossoms", 3, "con", 150, "minute", true, "A black lotus", "300-ft. tall, 30-ft. radius: bypasses poison resistance/immunity; apply Delphinium (40d8), Gloriosa (20d8+incap), Hydrangea (10d8-1d10), or Nightshade (12d8+0 speed)."],
    ["pyroclastic-cannon", "Pyroclastic Cannon", 3, "evo", 500, "inst", false, "Liquid magma from volcano heart", "500x15 ft. line DEX save or 50d8 fire damage + coated in lava (10d8 fire/turn)."],
    ["release-the-kraken", "Release the Kraken", 3, "con", 300, "minute", true, "A kraken's heart", "Conjure 8 watery tentacles (AC 18, 200 HP, 50-ft. reach, 6d6 bludgeoning + grapple/fling 12d6)."],
    ["true-alchemy", "True Alchemy", 3, "trs", 5, "inst", false, "Primordial matter worth 100,000 gp", "Touch 50-ft. cube object/magic item to permanently transmute it (artifacts require DC 40 save or arcane damage equal to max HP)."]
  ];

  return specs.map(([key, name, tier, school, range, durUnits, conc, mat, desc]) =>
    makeSpellItem({
      pack: SPELLS_PACK,
      key,
      name,
      tier,
      school,
      rangeValue: range,
      rangeUnits: "ft",
      durationValue: durUnits === "inst" ? null : 1,
      durationUnits: durUnits,
      concentration: conc,
      materials: mat,
      description: `<p>${desc}</p>`,
      activities: makeSaveActivity({
        idSeed: `${SPELLS_PACK}:${key}:act`,
        name,
        saveAbility: "dex",
        dcCalculation: "spell",
        dcFormula: "",
        damageFormula: ""
      })
    })
  );
}
