import fs from "node:fs";
import path from "node:path";
import { buildClassesPack } from "./data/classes.mjs";
import { buildSpeciesPack } from "./data/species.mjs";
import { buildFeaturesPack } from "./data/features.mjs";
import { buildShensArtsPack, buildVoicePack } from "./data/voice-and-arts.mjs";
import { buildItemsPack, buildSpellsPack } from "./data/items-and-spells.mjs";

const SOURCE_CODE = "Dragonflight";
const SOURCE_FULL = "Dragonflight & Monarchia Homebrew";

function stripHtml(html) {
  return String(html || "")
    .replace(/<\/p>\s*<p>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function toEntries(html) {
  return stripHtml(html)
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function build5etoolsJson() {
  const speciesItems = buildSpeciesPack().filter((i) => i.type === "race");
  const featureItems = buildFeaturesPack();
  const voiceItems = buildVoicePack();
  const artsItems = buildShensArtsPack();
  const gearItems = buildItemsPack();
  const spellItems = buildSpellsPack();
  const classItems = buildClassesPack();

  // 1. Races (Dragon Species)
  const race = speciesItems.map((sp) => {
    const flags = sp.flags?.["dragon-module"] ?? {};
    return {
      name: sp.name,
      source: SOURCE_CODE,
      creatureTypes: ["dragon"],
      size: ["M"],
      speed: { walk: 30, fly: 60 },
      darkvision: 60,
      blindsight: 10,
      ability: [{ choose: { from: ["str", "dex", "con", "int", "wis", "cha"], count: 2, amount: 2 } }],
      immune: flags.family !== "Orchid" && flags.speciesKey !== "brown" && flags.energyType ? [flags.energyType] : undefined,
      entries: toEntries(sp.system.description.value)
    };
  });

  // 2. Classes & Subclasses
  const dragonClass = {
    name: "Dragon",
    source: SOURCE_CODE,
    hd: { number: 1, faces: 12 },
    primaryAbility: [{ con: true }, { str: true }, { dex: true }, { cha: true }],
    proficiency: ["con", "wis", "cha"],
    startingProficiencies: {
      weapons: ["natural weapons (bite, claw, tail)"],
      skills: [{ choose: { from: ["arcana", "athletics", "deception", "history", "insight", "intimidation", "investigation", "nature", "perception", "persuasion", "stealth"], count: 1 } }]
    },
    subclassTitle: "Dragon Paradigm",
    optionalfeatureProgression: [
      {
        name: "Draconic Instinct",
        featureType: ["DI"],
        progression: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
      },
      {
        name: "Dragon Body Type",
        featureType: ["DBT"],
        progression: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
      },
      {
        name: "Dragon Feat",
        featureType: ["DF"],
        progression: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4]
      }
    ],
    classFeatures: [
      `Age Category: Wyrmling|Dragon|${SOURCE_CODE}|1`,
      `Draconic Instinct|Dragon|${SOURCE_CODE}|1`,
      `Dragon Body Type|Dragon|${SOURCE_CODE}|1`,
      `Hoard|Dragon|${SOURCE_CODE}|1`,
      { classFeature: `Dragon Paradigm|Dragon|${SOURCE_CODE}|2`, gainSubclassFeature: true },
      `Ability Score Improvement|Dragon|${SOURCE_CODE}|3`,
      `Multiattack|Dragon|${SOURCE_CODE}|4`,
      `Dragon Feat|Dragon|${SOURCE_CODE}|5`,
      { classFeature: `Dragon Paradigm Feature|Dragon|${SOURCE_CODE}|6`, gainSubclassFeature: true },
      `Age Category: Young|Dragon|${SOURCE_CODE}|7`,
      `Ability Score Improvement|Dragon|${SOURCE_CODE}|8`,
      `Dragon Feat|Dragon|${SOURCE_CODE}|9`,
      { classFeature: `Dragon Paradigm Feature|Dragon|${SOURCE_CODE}|10`, gainSubclassFeature: true },
      `Ability Score Improvement|Dragon|${SOURCE_CODE}|11`,
      `Dragon Feat|Dragon|${SOURCE_CODE}|12`,
      `Age Category: Adult|Dragon|${SOURCE_CODE}|13`,
      `Multiattack (3)|Dragon|${SOURCE_CODE}|14`,
      `Ability Score Improvement|Dragon|${SOURCE_CODE}|15`,
      { classFeature: `Dragon Paradigm Feature|Dragon|${SOURCE_CODE}|16`, gainSubclassFeature: true },
      `Dragon Feat|Dragon|${SOURCE_CODE}|17`,
      `Ability Score Improvement|Dragon|${SOURCE_CODE}|18`,
      `Age Category: Ancient|Dragon|${SOURCE_CODE}|19`,
      { classFeature: `Dragon Paradigm Feature|Dragon|${SOURCE_CODE}|20`, gainSubclassFeature: true }
    ]
  };

  const greatWyrmClass = {
    name: "Great Wyrm",
    source: SOURCE_CODE,
    hd: { number: 1, faces: 12 },
    proficiency: [],
    classFeatures: [
      `Age Category: Great Wyrm|Great Wyrm|${SOURCE_CODE}|1`,
      `Epic Dragon Paradigm|Great Wyrm|${SOURCE_CODE}|2`,
      `Draconic Ascension (2)|Great Wyrm|${SOURCE_CODE}|3`,
      `Council of Wyrms|Great Wyrm|${SOURCE_CODE}|4`,
      `Draconic Ascension (3)|Great Wyrm|${SOURCE_CODE}|5`,
      `Terrifying Presence|Great Wyrm|${SOURCE_CODE}|6`,
      `Draconic Ascension (4)|Great Wyrm|${SOURCE_CODE}|7`,
      `Domain Mastery|Great Wyrm|${SOURCE_CODE}|8`,
      `Draconic Ascension (5)|Great Wyrm|${SOURCE_CODE}|9`,
      `Venerable Elder|Great Wyrm|${SOURCE_CODE}|10`
    ]
  };

  const subclass = [
    {
      name: "Arcanist",
      shortName: "Arcanist",
      source: SOURCE_CODE,
      className: "Dragon",
      classSource: SOURCE_CODE,
      spellcastingAbility: "cha",
      casterProgression: "full",
      cantripProgression: [0, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
      spellsKnownProgression: [0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
      subclassSpells: [
        { className: "Sorcerer", classSource: "XPHB" }
      ],
      subclassFeatures: [
        `Arcanist|Dragon|${SOURCE_CODE}|Arcanist|${SOURCE_CODE}|2`,
        `Spellflurry|Dragon|${SOURCE_CODE}|Arcanist|${SOURCE_CODE}|6`,
        `Mystical Heritage|Dragon|${SOURCE_CODE}|Arcanist|${SOURCE_CODE}|10`,
        `Spellbreath Weapon|Dragon|${SOURCE_CODE}|Arcanist|${SOURCE_CODE}|16`,
        `High Arcanist|Dragon|${SOURCE_CODE}|Arcanist|${SOURCE_CODE}|20`
      ]
    },
    {
      name: "Knight",
      shortName: "Knight",
      source: SOURCE_CODE,
      className: "Dragon",
      classSource: SOURCE_CODE,
      subclassFeatures: [
        `Knight|Dragon|${SOURCE_CODE}|Knight|${SOURCE_CODE}|2`,
        `Knightly Arts|Dragon|${SOURCE_CODE}|Knight|${SOURCE_CODE}|6`,
        `Advanced Techniques|Dragon|${SOURCE_CODE}|Knight|${SOURCE_CODE}|10`,
        `Conquering Power|Dragon|${SOURCE_CODE}|Knight|${SOURCE_CODE}|16`,
        `Dragonaut|Dragon|${SOURCE_CODE}|Knight|${SOURCE_CODE}|20`
      ]
    },
    {
      name: "Imperator",
      shortName: "Imperator",
      source: SOURCE_CODE,
      className: "Dragon",
      classSource: SOURCE_CODE,
      subclassFeatures: [
        `Imperator|Dragon|${SOURCE_CODE}|Imperator|${SOURCE_CODE}|2`,
        `Draconic Brilliance|Dragon|${SOURCE_CODE}|Imperator|${SOURCE_CODE}|6`,
        `Dragonsworn Servant|Dragon|${SOURCE_CODE}|Imperator|${SOURCE_CODE}|10`,
        `Supernatural Presence|Dragon|${SOURCE_CODE}|Imperator|${SOURCE_CODE}|16`,
        `Dragon Sovereign|Dragon|${SOURCE_CODE}|Imperator|${SOURCE_CODE}|20`
      ]
    }
  ];

  const classFeature = [
    { name: "Age Category: Wyrmling", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 1, entries: ["Natural Armor 17, Ability Cap 21, Blindsight 10 ft., Darkvision 60 ft."] },
    { name: "Draconic Instinct", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 1, entries: ["Choose Cunning (13+DEX AC, DEX Save DC, Finesse), Power (+1 size natural weapons, STR Save DC), or Survival (+2 HP/lvl, full HD on Long Rest, CON Save DC)."] },
    { name: "Dragon Body Type", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 1, entries: ["Choose Wyrm, Land Drake, Wind Serpent, or Wyvern."] },
    { name: "Hoard", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 1, entries: ["Maintain your treasure hoard to advance age categories (10,000 gp Young, 80,000 gp Adult, 1,000,000 gp Ancient)."] },
    { name: "Dragon Paradigm", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 2, entries: ["Choose Arcanist, Knight, or Imperator."] },
    { name: "Ability Score Improvement", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 3, entries: ["When you reach 3rd level, and again at 8th, 11th, 15th, and 18th level, you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1. As normal, you can't increase an ability score above 20 using this feature."] },
    { name: "Multiattack", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 4, entries: ["Make 1 Bite/Tail + 1 Claw (2 Claw at 9th; 1 Bite + 2 Claw + 1 Tail at 14th)."] },
    { name: "Dragon Feat", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 5, entries: ["Choose a Dragon Feat for which you meet the prerequisites."] },
    { name: "Dragon Paradigm Feature", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 6, entries: ["Gain your Dragon Paradigm feature."] },
    { name: "Age Category: Young", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 7, entries: ["Natural Armor 18, Ability Cap 25, Blindsight 30 ft., Darkvision 120 ft."] },
    { name: "Ability Score Improvement", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 8, entries: ["When you reach 8th level, you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1. As normal, you can't increase an ability score above 20 using this feature."] },
    { name: "Dragon Feat", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 9, entries: ["Choose a Dragon Feat."] },
    { name: "Dragon Paradigm Feature", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 10, entries: ["Gain your Dragon Paradigm feature."] },
    { name: "Ability Score Improvement", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 11, entries: ["When you reach 11th level, you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1. As normal, you can't increase an ability score above 20 using this feature."] },
    { name: "Dragon Feat", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 12, entries: ["Choose a Dragon Feat."] },
    { name: "Age Category: Adult", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 13, entries: ["Natural Armor 19, Ability Cap 28, Frightful Presence."] },
    { name: "Multiattack (3)", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 14, entries: ["Make 1 Bite, 2 Claw, and 1 Tail attack."] },
    { name: "Ability Score Improvement", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 15, entries: ["When you reach 15th level, you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1. As normal, you can't increase an ability score above 20 using this feature."] },
    { name: "Dragon Paradigm Feature", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 16, entries: ["Gain your Dragon Paradigm feature."] },
    { name: "Dragon Feat", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 17, entries: ["Choose a Dragon Feat."] },
    { name: "Ability Score Improvement", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 18, entries: ["When you reach 18th level, you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1. As normal, you can't increase an ability score above 20 using this feature."] },
    { name: "Age Category: Ancient", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 19, entries: ["Natural Armor 21, Ability Cap 30."] },
    { name: "Dragon Paradigm Feature", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, level: 20, entries: ["Gain your Dragon Paradigm capstone."] },
    { name: "Age Category: Great Wyrm", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 1, entries: ["10d12 HD/level, Ability Cap 40, Timeless, Draconic Superiority, Mythic Resistance, Immensity."] },
    { name: "Epic Dragon Paradigm", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 2, entries: ["Unlock your Epic Paradigm features."] },
    { name: "Draconic Ascension (2)", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 3, entries: ["Choose a Draconic Ascension evolution."] },
    { name: "Council of Wyrms", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 4, entries: ["Join the interplanar Council of Wyrms."] },
    { name: "Draconic Ascension (3)", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 5, entries: ["Choose a Draconic Ascension evolution."] },
    { name: "Terrifying Presence", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 6, entries: ["Frightful Presence bypasses non-Deific immunity and can slay creatures failing by 10+."] },
    { name: "Draconic Ascension (4)", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 7, entries: ["Choose a Draconic Ascension evolution."] },
    { name: "Domain Mastery", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 8, entries: ["Lair Actions and Regional Effects become Epic effects."] },
    { name: "Draconic Ascension (5)", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 9, entries: ["Choose a Draconic Ascension evolution."] },
    { name: "Venerable Elder", source: SOURCE_CODE, className: "Great Wyrm", classSource: SOURCE_CODE, level: 10, entries: ["Immunity to bludgeoning, piercing, and slashing damage from non-Epic sources."] }
  ];

  const subclassFeature = [
    {
      name: "Arcanist",
      source: SOURCE_CODE,
      className: "Dragon",
      classSource: SOURCE_CODE,
      subclassShortName: "Arcanist",
      subclassSource: SOURCE_CODE,
      level: 2,
      entries: [
        "Arcanist Dragons weave innate draconic sorcery through Spell Points.",
        { type: "refSubclassFeature", subclassFeature: `Draconic Magic & Arcane Jaws|Dragon|${SOURCE_CODE}|Arcanist|${SOURCE_CODE}|2` }
      ]
    },
    { name: "Draconic Magic & Arcane Jaws", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Arcanist", subclassSource: SOURCE_CODE, level: 2, header: 1, entries: ["Cast Arcanist spells using Spell Points; spend SP on Bite hits for +1d6 per 2 SP."] },
    { name: "Spellflurry", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Arcanist", subclassSource: SOURCE_CODE, level: 6, entries: ["Bonus action + 3 SP to cast a cantrip after casting an action spell."] },
    { name: "Mystical Heritage", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Arcanist", subclassSource: SOURCE_CODE, level: 10, entries: ["Gain Change Shape and Beguiling Presence, Magical Senses, or Mysterious Stranger."] },
    { name: "Spellbreath Weapon", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Arcanist", subclassSource: SOURCE_CODE, level: 16, entries: ["Combine breath weapon with an instantaneous AoE spell."] },
    { name: "High Arcanist", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Arcanist", subclassSource: SOURCE_CODE, level: 20, entries: ["Use Spell Save DC for Dragon Save DC; advantage on saves vs spells & resistance to spell damage."] },
    {
      name: "Knight",
      source: SOURCE_CODE,
      className: "Dragon",
      classSource: SOURCE_CODE,
      subclassShortName: "Knight",
      subclassSource: SOURCE_CODE,
      level: 2,
      entries: [
        "Dragon Knights channel Primal Fury and swear a Draconic Code.",
        { type: "refSubclassFeature", subclassFeature: `Primal Fury & Honor the Code|Dragon|${SOURCE_CODE}|Knight|${SOURCE_CODE}|2` }
      ]
    },
    { name: "Primal Fury & Honor the Code", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Knight", subclassSource: SOURCE_CODE, level: 2, header: 1, entries: ["Enter Primal Fury as a bonus action; choose Code of the Predator, Shaper, or Sentinel."] },
    { name: "Knightly Arts", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Knight", subclassSource: SOURCE_CODE, level: 6, entries: ["Advance your chosen Draconic Code."] },
    { name: "Advanced Techniques", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Knight", subclassSource: SOURCE_CODE, level: 10, entries: ["Advance your chosen Draconic Code."] },
    { name: "Conquering Power", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Knight", subclassSource: SOURCE_CODE, level: 16, entries: ["Advance your chosen Draconic Code."] },
    { name: "Dragonaut", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Knight", subclassSource: SOURCE_CODE, level: 20, entries: ["Maximize natural weapon damage during Primal Fury."] },
    {
      name: "Imperator",
      source: SOURCE_CODE,
      className: "Dragon",
      classSource: SOURCE_CODE,
      subclassShortName: "Imperator",
      subclassSource: SOURCE_CODE,
      level: 2,
      entries: [
        "Imperators command the battlefield with Tactical Genius and Plan of Attack.",
        { type: "refSubclassFeature", subclassFeature: `Tactical Genius & Plan of Attack|Dragon|${SOURCE_CODE}|Imperator|${SOURCE_CODE}|2` }
      ]
    },
    { name: "Tactical Genius & Plan of Attack", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Imperator", subclassSource: SOURCE_CODE, level: 2, header: 1, entries: ["Use INT for social skills; Bonus action Disengage/Hide; Plan of Attack deals +d10s (Imperator) or +d8s (Allies)."] },
    { name: "Draconic Brilliance", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Imperator", subclassSource: SOURCE_CODE, level: 6, entries: ["INT save proficiency, advantage on INT checks, 3 INT/WIS/CHA skill proficiencies/expertise."] },
    { name: "Dragonsworn Servant", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Imperator", subclassSource: SOURCE_CODE, level: 10, entries: ["Attract a loyal Dragonsworn bodyguard."] },
    { name: "Supernatural Presence", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Imperator", subclassSource: SOURCE_CODE, level: 16, entries: ["Choose Challenging, Inspiring, Majestic, or Superior Presence."] },
    { name: "Dragon Sovereign", source: SOURCE_CODE, className: "Dragon", classSource: SOURCE_CODE, subclassShortName: "Imperator", subclassSource: SOURCE_CODE, level: 20, entries: ["Use INT saves for WIS/CHA; roll 3d20 with advantage."] }
  ];

  // 3. Feats & Optional Features (Dragon Feats, Body Types, Instincts, Wisdoms, Shen's Arts)
  const toOptType = (f) => {
    const n = f.name.toLowerCase();
    if (n.includes("instinct")) return "DI";
    if (n.includes("body type")) return "DBT";
    return "DF";
  };
  const optionalfeature = featureItems
    .filter((i) => i.type === "feat")
    .map((f) => ({
      name: f.name,
      source: SOURCE_CODE,
      featureType: [toOptType(f)],
      prerequisite: f.system.requirements ? [{ other: f.system.requirements }] : undefined,
      entries: toEntries(f.system.description.value)
    }));

  const feat = [
    ...featureItems.filter((i) => i.type === "feat"),
    ...voiceItems,
    ...artsItems
  ].map((f) => ({
    name: f.name,
    source: SOURCE_CODE,
    prerequisite: f.system.requirements ? [{ other: f.system.requirements }] : undefined,
    entries: toEntries(f.system.description.value)
  }));

  // 4. Items (Soul Dolls, Dragon Mail, Gemstone Hearts, Pocket Hoards, Wargear)
  const rarityMap = {
    common: "common",
    uncommon: "uncommon",
    rare: "rare",
    veryRare: "very rare",
    legendary: "legendary",
    artifact: "artifact"
  };
  const armorTypeMap = { light: "LA", medium: "MA", heavy: "HA" };
  const item = gearItems
    .filter((i) => i.type === "equipment")
    .map((eq) => {
      const armorType = armorTypeMap[eq.system.type?.value];
      return {
        name: eq.name,
        source: SOURCE_CODE,
        type: armorType || "G",
        wondrous: !armorType ? true : undefined,
        rarity: rarityMap[eq.system.rarity] || "none",
        reqAttune: eq.system.attunement === "required" ? true : undefined,
        value: eq.system.price?.value ? eq.system.price.value * 100 : undefined,
        ac: eq.system.armor?.value || undefined,
        strength: eq.system.strength ? String(eq.system.strength) : undefined,
        stealth: eq.system.properties?.includes("stealthDisadvantage") || undefined,
        entries: toEntries(eq.system.description.value)
      };
    });

  // 5. Epic Spells
  const schoolMap = { abj: "A", con: "C", div: "D", enc: "E", evo: "V", ill: "I", nec: "N", trs: "T" };
  const spell = spellItems.map((sp) => {
    const durUnit = sp.system.duration?.units || "inst";
    const durObj =
      durUnit === "inst"
        ? { type: "instant" }
        : {
            type: "timed",
            duration: { type: durUnit === "hour" ? "hour" : "minute", amount: sp.system.duration?.value || 1 },
            concentration: sp.system.properties?.includes("concentration") || undefined
          };
    return {
      name: sp.name,
      source: SOURCE_CODE,
      level: 9,
      school: schoolMap[sp.system.school] || "V",
      time: [{ number: 1, unit: "action" }],
      range: { type: "point", distance: { type: "feet", amount: sp.system.range?.value || 120 } },
      components: { v: true, s: true, m: sp.system.materials?.value || undefined },
      duration: [durObj],
      classes: {
        fromSubclass: [
          {
            class: { name: "Dragon", source: SOURCE_CODE },
            subclass: { name: "Arcanist", shortName: "Arcanist", source: SOURCE_CODE }
          }
        ]
      },
      entries: toEntries(sp.system.description.value)
    };
  });

  return {
    _meta: {
      sources: [
        {
          json: SOURCE_CODE,
          abbreviation: "DF",
          full: SOURCE_FULL,
          authors: ["2CGaming", "Monarchia Homebrew"],
          convertedBy: ["dragon-module"]
        }
      ],
      optionalFeatureTypes: {
        DI: "Draconic Instinct",
        DBT: "Dragon Body Type",
        DF: "Dragon Feat"
      },
      dateAdded: 1700000000,
      dateLastModified: Math.floor(Date.now() / 1000)
    },
    race,
    class: [dragonClass, greatWyrmClass],
    subclass,
    classFeature,
    subclassFeature,
    optionalfeature,
    feat,
    item,
    spell
  };
}

const outDir = path.resolve("homebrew");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "dragonflight-5etools.json");
const data = build5etoolsJson();
fs.writeFileSync(outFile, JSON.stringify(data, null, 2));
console.log(
  `Built ${outFile}: ${data.race.length} races, ${data.class.length} classes, ${data.subclass.length} subclasses, ${data.feat.length} feats, ${data.item.length} items, ${data.spell.length} spells.`
);
