import { baseStats, makeFeatItem, makeId, makeUtilityActivity } from "../lib/item-factory.mjs";

const PACK = "dragon-classes";
const FEAT_PACK = "dragon-features";
const VOICE_PACK = "dragon-voice";

function featUuid(key) {
  return `Compendium.dragon-module.${FEAT_PACK}.Item.${makeId(`${FEAT_PACK}:${key}`)}`;
}

function voiceUuid(key) {
  return `Compendium.dragon-module.${VOICE_PACK}.Item.${makeId(`${VOICE_PACK}:${key}`)}`;
}

function classFeatUuid(key) {
  return `Compendium.dragon-module.${PACK}.Item.${makeId(`${PACK}:${key}`)}`;
}

export function buildClassesPack() {
  const items = [];

  // Paradigm Features (granted by Subclasses)
  const paradigmFeatures = [
    // Arcanist
    ["arcanist-spellcasting", "Draconic Magic & Spellcasting", "Arcanist", "<p>Cast Arcanist spells without somatic components or material components without a listed gp cost. Touch spell reach equals Bite reach. Uses Charisma and Spell Points (8 at 2nd to 188 at 20th, 203-359 at 22nd-30th).</p>"],
    ["arcanist-arcane-jaws", "Arcane Jaws", "Arcanist", "<p>On a Bite hit, expend spell points up to your character level to deal +1d6 energy damage per 2 spell points expended.</p>"],
    ["arcanist-spellflurry", "Spellflurry", "Arcanist", "<p>6th level: When casting an action spell, spend 3 SP as a bonus action to cast a cantrip (2 cantrips for +3 SP at 9th, 3 cantrips at 14th).</p>"],
    ["arcanist-mystical-heritage", "Mystical Heritage", "Arcanist", "<p>10th level: Gain Change Shape (humanoid/beast CR <= level) and choose Beguiling Presence, Magical Senses, or Mysterious Stranger.</p>"],
    ["arcanist-spellbreath", "Spellbreath Weapon", "Arcanist", "<p>16th level: Imbue your breath weapon with an instantaneous AoE action spell (recharges breath on short/long rest).</p>"],
    ["arcanist-high-arcanist", "High Arcanist", "Arcanist", "<p>20th level: Use Spell Save DC instead of Dragon Save DC; advantage on saves vs spells/magical effects; resistance to spell damage.</p>"],
    ["arcanist-epic-magic", "Epic Magic", "Arcanist", "<p>22nd level (Great Wyrm): Unlock Tier 1–3 Epic Spells and Great Wyrm Spell Point progression (203–359 SP).</p>"],

    // Knight
    ["knight-primal-fury", "Primal Fury", "Knight", "<p>Bonus action (1 min, 1/rest, 2/rest at 10th): advantage on natural weapon attacks, +PB natural weapon damage, advantage on saves vs incapacitated/unconscious/paralyzed/petrified/stunned, cannot speak.</p>"],
    ["knight-honor-code", "Honor the Code (Predator / Shaper / Sentinel)", "Knight", "<p>Choose Code of the Predator, Code of the Shaper, or Code of the Sentinel. Advances at 6th, 10th, 16th, 20th, and 22nd (Enlightened Tenets).</p>"],
    ["knight-dragonaut", "Dragonaut", "Knight", "<p>20th level: Deal maximum damage with natural weapons during Primal Fury + Code capstone (Draconic Hunger / Energy Mantle / Invincible).</p>"],
    ["knight-ancient-might", "Ancient Might & Enlightened Tenets", "Knight", "<p>22nd level (Great Wyrm): Immune to incapacitated/paralyzed/petrified/stunned/unconscious in Primal Fury; minimum die roll 3 (4 at 26th, 5 at 30th); Epic Code capstone.</p>"],

    // Imperator
    ["imperator-tactical-genius", "Tactical Genius", "Imperator", "<p>Use Intelligence modifier for Deception, Intimidation, and Persuasion. Immediately after taking your action, use your bonus action to Disengage or Hide.</p>"],
    ["imperator-plan-of-attack", "Plan of Attack", "Imperator", "<p>Bonus action (120 ft.): next weapon hit before your next turn deals extra damage — <strong>d10s</strong> from you (Imperator) or <strong>d8s</strong> from allies: 2 dice at 2nd, 4 at 6th, 6 at 10th, 8 at 14th, 10 at 20th (up to 40 with Deadly Precision).</p>"],
    ["imperator-draconic-brilliance", "Draconic Brilliance", "Imperator", "<p>6th level: Proficiency in INT saves, advantage on INT checks, proficiency/expertise in 3 INT/WIS/CHA skills.</p>"],
    ["imperator-dragonsworn", "Dragonsworn Servant", "Imperator", "<p>10th level: Attract a loyal Dragonsworn bodyguard (AC 20, 9 + 10/level HP, transfers half your damage taken within 120 ft.).</p>"],
    ["imperator-supernatural-presence", "Supernatural Presence", "Imperator", "<p>16th level: Choose Challenging, Inspiring, Majestic, or Superior Presence as an alternative to Frightful Presence.</p>"],
    ["imperator-dragon-sovereign", "Dragon Sovereign", "Imperator", "<p>20th level: Attempt INT saves in place of WIS/CHA saves; roll 3d20 instead of 2d20 when rolling with advantage.</p>"],
    ["imperator-deadly-precision", "Deadly Precision & Wyrmtongue", "Imperator", "<p>22nd level (Great Wyrm): Plan of Attack forces INT save for 20d12 (30d12 at 26th, 40d12 at 30th); choose who understands your speech.</p>"]
  ];

  for (const [key, name, paradigm, desc] of paradigmFeatures) {
    const activities =
      key === "imperator-plan-of-attack"
        ? makeUtilityActivity({
            idSeed: `${PACK}:${key}:act`,
            name: "Expose Flaw (Plan of Attack)",
            activation: "bonus"
          })
        : key === "knight-primal-fury"
          ? makeUtilityActivity({
              idSeed: `${PACK}:${key}:act`,
              name: "Enter Primal Fury",
              activation: "bonus",
              usesMax: "1",
              recoveryPeriod: "sr"
            })
          : {};

    const effects =
      key === "knight-primal-fury"
        ? [
            {
              _id: makeId(`${PACK}:${key}:ef`),
              name: "Primal Fury",
              img: "icons/creatures/abilities/dragon-strike-red.webp",
              origin: `Compendium.dragon-module.${PACK}.Item.${makeId(`${PACK}:${key}`)}`,
              disabled: true,
              duration: { rounds: 10 },
              changes: [
                { key: "system.bonuses.mwak.damage", mode: 2, value: "+@prof" },
                { key: "flags.midi-qol.advantage.attack.mwak", mode: 5, value: "1" }
              ]
            }
          ]
        : [];

    items.push(
      makeFeatItem({
        pack: PACK,
        key,
        name,
        description: desc,
        img: "icons/creatures/abilities/dragon-ice-breath-blue.webp",
        typeValue: "class",
        subtype: paradigm.toLowerCase(),
        activities,
        effects
      })
    );
  }

  // 1. Dragon Class (Levels 1-20)
  const dragonId = makeId(`${PACK}:dragon`);
  items.push({
    _id: dragonId,
    name: "Dragon",
    type: "class",
    img: "icons/creatures/reptiles/dragon-horned-red.webp",
    system: {
      description: {
        value: "<p>The <strong>Dragon</strong> class (Levels 1–20) from 2CGaming's <em>Dragonflight</em>. Hit Dice: 2d12 per level (automated by Dragonflight module). Proficiency Bonus scales from +2 to +8. Unlocks Age Categories Wyrmling (1), Young (7), Adult (13), and Ancient (19).</p>",
        chat: ""
      },
      source: { custom: "Dragonflight Ch. 2", revision: 1, rules: "2024" },
      identifier: "dragon",
      startingEquipment: [],
      levels: 1,
      hd: { additional: "", denomination: "d12", spent: 0 },
      primaryAbility: { value: ["con"], all: true },
      properties: [],
      spellcasting: { progression: "none", preparation: { formula: "" }, ability: "" },
      wealth: "",
      advancement: [
        {
          _id: makeId(`${PACK}:dragon:hp`),
          type: "HitPoints",
          configuration: {},
          value: {}
        },
        {
          _id: makeId(`${PACK}:dragon:traits`),
          type: "Trait",
          level: 1,
          configuration: {
            grants: ["saves:con", "saves:wis", "saves:cha"],
            mode: "default",
            allowReplacements: false,
            choices: [
              {
                count: 1,
                pool: ["skills:arc", "skills:ath", "skills:dec", "skills:his", "skills:ins", "skills:itm", "skills:inv", "skills:nat", "skills:prc", "skills:per", "skills:ste"]
              }
            ]
          },
          value: { chosen: [] },
          title: "Dragon Proficiencies"
        },
        {
          _id: makeId(`${PACK}:dragon:scale-breath`),
          type: "ScaleValue",
          configuration: {
            identifier: "breath-weapon",
            type: "dice",
            scale: {
              1: { number: 2, faces: 10 }, 2: { number: 3, faces: 10 }, 3: { number: 4, faces: 10 },
              4: { number: 5, faces: 10 }, 6: { number: 6, faces: 10 }, 7: { number: 7, faces: 10 },
              9: { number: 8, faces: 10 }, 10: { number: 9, faces: 10 }, 12: { number: 10, faces: 10 },
              13: { number: 11, faces: 10 }, 15: { number: 12, faces: 10 }, 16: { number: 13, faces: 10 },
              18: { number: 14, faces: 10 }, 19: { number: 15, faces: 10 }, 20: { number: 16, faces: 10 }
            }
          },
          value: {},
          title: "Breath Weapon"
        },
        {
          _id: makeId(`${PACK}:dragon:scale-pb`),
          type: "ScaleValue",
          configuration: {
            identifier: "dragon-proficiency",
            type: "number",
            scale: {
              1: { value: 2 }, 5: { value: 3 }, 8: { value: 4 }, 11: { value: 5 },
              14: { value: 6 }, 17: { value: 7 }, 20: { value: 8 }
            }
          },
          value: {},
          title: "Dragon Proficiency"
        },
        {
          _id: makeId(`${PACK}:dragon:grant-lvl1`),
          type: "ItemGrant",
          level: 1,
          configuration: {
            items: [
              { uuid: featUuid("bite"), optional: false },
              { uuid: featUuid("claw"), optional: false },
              { uuid: featUuid("tail"), optional: false },
              { uuid: featUuid("age-wyrmling"), optional: false },
              { uuid: featUuid("hoard"), optional: false },
              { uuid: voiceUuid("breath-weapon"), optional: false }
            ],
            optional: false,
            spell: null
          },
          value: {},
          title: "1st-Level Dragon Features"
        },
        {
          _id: makeId(`${PACK}:dragon:choice-instinct`),
          type: "ItemChoice",
          level: 1,
          configuration: {
            choices: { 1: { count: 1, replacement: false } },
            allowDrops: true,
            type: "feat",
            pool: [
              { uuid: featUuid("instinct-cunning") },
              { uuid: featUuid("instinct-power") },
              { uuid: featUuid("instinct-survival") }
            ],
            restriction: {}
          },
          value: { added: {}, replaced: {} },
          title: "Draconic Instinct"
        },
        {
          _id: makeId(`${PACK}:dragon:choice-body`),
          type: "ItemChoice",
          level: 1,
          configuration: {
            choices: { 1: { count: 1, replacement: false } },
            allowDrops: true,
            type: "feat",
            pool: [
              { uuid: featUuid("body-wyrm") },
              { uuid: featUuid("body-land-drake") },
              { uuid: featUuid("body-wind-serpent") },
              { uuid: featUuid("body-wyvern") }
            ],
            restriction: {}
          },
          value: { added: {}, replaced: {} },
          title: "Dragon Body Type"
        },
        {
          _id: makeId(`${PACK}:dragon:subclass`),
          type: "Subclass",
          level: 2,
          configuration: {},
          value: {},
          title: "Dragon Paradigm"
        },
        ...[3, 5, 8, 11, 15, 18].map((lvl) => ({
          _id: makeId(`${PACK}:dragon:asi:${lvl}`),
          type: "AbilityScoreImprovement",
          level: lvl,
          configuration: { points: 4, fixed: {}, cap: 2, locked: [] },
          value: { type: "asi" }
        })),
        {
          _id: makeId(`${PACK}:dragon:grant-4`),
          type: "ItemGrant",
          level: 4,
          configuration: { items: [{ uuid: featUuid("multiattack"), optional: false }], optional: false, spell: null },
          value: {},
          title: "Multiattack"
        },
        {
          _id: makeId(`${PACK}:dragon:grant-7`),
          type: "ItemGrant",
          level: 7,
          configuration: { items: [{ uuid: featUuid("age-young"), optional: false }], optional: false, spell: null },
          value: {},
          title: "Age Category: Young"
        },
        {
          _id: makeId(`${PACK}:dragon:grant-13`),
          type: "ItemGrant",
          level: 13,
          configuration: {
            items: [
              { uuid: featUuid("age-adult"), optional: false },
              { uuid: featUuid("frightful-presence"), optional: false }
            ],
            optional: false,
            spell: null
          },
          value: {},
          title: "Age Category: Adult"
        },
        {
          _id: makeId(`${PACK}:dragon:grant-19`),
          type: "ItemGrant",
          level: 19,
          configuration: { items: [{ uuid: featUuid("age-ancient"), optional: false }], optional: false, spell: null },
          value: {},
          title: "Age Category: Ancient"
        }
      ]
    },
    effects: [],
    folder: null,
    sort: 0,
    ownership: { default: 0 },
    flags: { "dragon-module": { isDragonClass: true } },
    _stats: baseStats()
  });

  // 2. Great Wyrm Class (Levels 21-30 / 1-10 Epic)
  items.push({
    _id: makeId(`${PACK}:great-wyrm`),
    name: "Great Wyrm (Levels 21–30)",
    type: "class",
    img: "icons/creatures/reptiles/dragon-horned-purple.webp",
    system: {
      description: {
        value: "<p>Epic Dragon progression (Levels 21–30, 10d12 Hit Dice per level). Add alongside your 20th-level Dragon class. Proficiency Bonus scales from +9 to +13, Ability Cap becomes 40, and Breath Weapon scales from 20d10 to 80d10.</p>",
        chat: ""
      },
      source: { custom: "Dragonflight Ch. 6", revision: 1, rules: "2024" },
      identifier: "great-wyrm",
      startingEquipment: [],
      levels: 1,
      hd: { additional: "", denomination: "d12", spent: 0 },
      primaryAbility: { value: ["con"], all: true },
      properties: [],
      spellcasting: { progression: "none", preparation: { formula: "" }, ability: "" },
      wealth: "",
      advancement: [
        { _id: makeId(`${PACK}:gw:hp`), type: "HitPoints", configuration: {}, value: {} },
        {
          _id: makeId(`${PACK}:gw:grant1`),
          type: "ItemGrant",
          level: 1,
          configuration: { items: [{ uuid: featUuid("age-great-wyrm"), optional: false }], optional: false, spell: null },
          value: {},
          title: "Age Category: Great Wyrm"
        }
      ]
    },
    effects: [],
    folder: null,
    sort: 0,
    ownership: { default: 0 },
    flags: { "dragon-module": { isGreatWyrmClass: true } },
    _stats: baseStats()
  });

  // 3. Subclasses (Dragon Paradigms)
  const subclasses = [
    {
      key: "arcanist",
      name: "Arcanist",
      desc: "<p>Taps into the reservoir of arcane energy beneath your scales. Casts spells using Charisma and Spell Points.</p>",
      spellcasting: { progression: "full", preparation: { formula: "" }, ability: "cha" },
      grants: [
        [2, ["arcanist-spellcasting", "arcanist-arcane-jaws"]],
        [6, ["arcanist-spellflurry"]],
        [10, ["arcanist-mystical-heritage"]],
        [16, ["arcanist-spellbreath"]],
        [20, ["arcanist-high-arcanist"]]
      ]
    },
    {
      key: "knight",
      name: "Knight",
      desc: "<p>Dragons of might and uncontested physical prowess. Masters of Primal Fury and the Draconic Codes (Predator, Shaper, Sentinel).</p>",
      spellcasting: { progression: "none", preparation: { formula: "" }, ability: "" },
      grants: [
        [2, ["knight-primal-fury", "knight-honor-code"]],
        [20, ["knight-dragonaut"]]
      ]
    },
    {
      key: "imperator",
      name: "Imperator",
      desc: "<p>Strategists and leaders among dragonkind, wielding prodigious Intelligence for Tactical Genius, Plan of Attack, and Dragonsworn servants.</p>",
      spellcasting: { progression: "none", preparation: { formula: "" }, ability: "" },
      grants: [
        [2, ["imperator-tactical-genius", "imperator-plan-of-attack"]],
        [6, ["imperator-draconic-brilliance"]],
        [10, ["imperator-dragonsworn"]],
        [16, ["imperator-supernatural-presence"]],
        [20, ["imperator-dragon-sovereign"]]
      ]
    }
  ];

  for (const sc of subclasses) {
    items.push({
      _id: makeId(`${PACK}:${sc.key}`),
      name: sc.name,
      type: "subclass",
      img: "icons/creatures/abilities/dragon-fire-breath-orange.webp",
      system: {
        description: { value: sc.desc, chat: "" },
        source: { custom: "Dragonflight Ch. 2", revision: 1, rules: "2024" },
        identifier: sc.key,
        classIdentifier: "dragon",
        spellcasting: sc.spellcasting,
        advancement: sc.grants.map(([lvl, keys]) => ({
          _id: makeId(`${PACK}:${sc.key}:grant:${lvl}`),
          type: "ItemGrant",
          level: lvl,
          configuration: {
            items: keys.map((k) => ({ uuid: classFeatUuid(k), optional: false })),
            optional: false,
            spell: null
          },
          value: {},
          title: `${sc.name} Level ${lvl} Features`
        }))
      },
      effects: [],
      folder: null,
      sort: 0,
      ownership: { default: 0 },
      flags: { "dragon-module": { paradigm: sc.key } },
      _stats: baseStats()
    });
  }

  return items;
}
