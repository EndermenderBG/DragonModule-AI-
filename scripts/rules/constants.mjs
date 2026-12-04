export const MODULE_ID = "dragon-module";

/**
 * Features by Constitution table (Dragonflight p. 42)
 * Ordered from smallest (index 0) to largest (index 5).
 * Note: Foundry dnd5e 5.3.3 actorSizes are: tiny, sm, med, lg, huge, grg.
 * "Immense" maps to "grg" in dnd5e with an immense flag/scale handling.
 */
export const SIZE_TIERS = [
  {
    key: "small",
    label: "Small",
    dnd5eSize: "sm",
    minCon: 1,
    maxCon: 11,
    walkSpeed: 30,
    flySpeed: 60,
    bite: { dice: "1d8", energyDice: null, type: "piercing", reach: 5 },
    claw: { dice: "1d6", type: "slashing", reach: 5 },
    tail: null
  },
  {
    key: "medium",
    label: "Medium",
    dnd5eSize: "med",
    minCon: 12,
    maxCon: 17,
    walkSpeed: 30,
    flySpeed: 60,
    bite: { dice: "1d12", energyDice: null, type: "piercing", reach: 5 },
    claw: { dice: "1d8", type: "slashing", reach: 5 },
    tail: null
  },
  {
    key: "large",
    label: "Large",
    dnd5eSize: "lg",
    minCon: 18,
    maxCon: 21,
    walkSpeed: 40,
    flySpeed: 80,
    bite: { dice: "2d8", energyDice: null, type: "piercing", reach: 10 },
    claw: { dice: "2d6", type: "slashing", reach: 5 },
    tail: { dice: "1d8", type: "bludgeoning", reach: 15 }
  },
  {
    key: "huge",
    label: "Huge",
    dnd5eSize: "huge",
    minCon: 22,
    maxCon: 25,
    walkSpeed: 40,
    flySpeed: 80,
    bite: { dice: "2d10", energyDice: "2d6", type: "piercing", reach: 10 },
    claw: { dice: "2d8", type: "slashing", reach: 5 },
    tail: { dice: "2d8", type: "bludgeoning", reach: 15 }
  },
  {
    key: "gargantuan",
    label: "Gargantuan",
    dnd5eSize: "grg",
    minCon: 26,
    maxCon: 30,
    walkSpeed: 50,
    flySpeed: 120,
    bite: { dice: "2d12", energyDice: "4d6", type: "piercing", reach: 15 },
    claw: { dice: "2d10", type: "slashing", reach: 10 },
    tail: { dice: "3d8", type: "bludgeoning", reach: 20 }
  },
  {
    key: "immense",
    label: "Immense",
    dnd5eSize: "grg",
    minCon: 31,
    maxCon: 99,
    walkSpeed: 60,
    flySpeed: 140,
    bite: { dice: "3d12", energyDice: "6d6", type: "piercing", reach: 15 },
    claw: { dice: "2d12", type: "slashing", reach: 10 },
    tail: { dice: "4d8", type: "bludgeoning", reach: 25 }
  }
];

/**
 * Age Categories (Dragonflight pp. 44-46, Ch. 6 p. 133)
 */
export const AGE_CATEGORIES = [
  {
    key: "wyrmling",
    label: "Wyrmling",
    minLevel: 1,
    maxLevel: 6,
    abilityMax: 21,
    naturalArmor: 17,
    blindsight: 10,
    darkvision: 60,
    weaponCoatDice: 1,
    breathBombRadius: 20,
    toxicPheromonesRadius: 15
  },
  {
    key: "young",
    label: "Young",
    minLevel: 7,
    maxLevel: 12,
    abilityMax: 25,
    naturalArmor: 18,
    blindsight: 30,
    darkvision: 120,
    weaponCoatDice: 2,
    breathBombRadius: 20,
    toxicPheromonesRadius: 30
  },
  {
    key: "adult",
    label: "Adult",
    minLevel: 13,
    maxLevel: 18,
    abilityMax: 28,
    naturalArmor: 19,
    blindsight: 30,
    darkvision: 120,
    weaponCoatDice: 4,
    breathBombRadius: 30,
    toxicPheromonesRadius: 60
  },
  {
    key: "ancient",
    label: "Ancient",
    minLevel: 19,
    maxLevel: 20,
    abilityMax: 30,
    naturalArmor: 21,
    blindsight: 30,
    darkvision: 120,
    weaponCoatDice: 6,
    breathBombRadius: 60,
    toxicPheromonesRadius: 120
  },
  {
    key: "great-wyrm",
    label: "Great Wyrm",
    minLevel: 21,
    maxLevel: 30,
    abilityMax: 40,
    naturalArmor: 21,
    blindsight: 30,
    darkvision: 120,
    weaponCoatDice: 6,
    breathBombRadius: 60,
    toxicPheromonesRadius: 300
  }
];

/**
 * Level progression table for Levels 1-30 (Dragonflight p. 43 & p. 133)
 */
export const DRAGON_PROGRESSION = {
  1:  { pb: 2, breathDice: 2,  cone: 15,  line: 40  },
  2:  { pb: 2, breathDice: 3,  cone: 15,  line: 40  },
  3:  { pb: 2, breathDice: 4,  cone: 15,  line: 40  },
  4:  { pb: 2, breathDice: 5,  cone: 15,  line: 40  },
  5:  { pb: 3, breathDice: 5,  cone: 30,  line: 60  },
  6:  { pb: 3, breathDice: 6,  cone: 30,  line: 60  },
  7:  { pb: 3, breathDice: 7,  cone: 30,  line: 60  },
  8:  { pb: 4, breathDice: 7,  cone: 45,  line: 90  },
  9:  { pb: 4, breathDice: 8,  cone: 45,  line: 90  },
  10: { pb: 4, breathDice: 9,  cone: 45,  line: 90  },
  11: { pb: 5, breathDice: 9,  cone: 60,  line: 120 },
  12: { pb: 5, breathDice: 10, cone: 60,  line: 120 },
  13: { pb: 5, breathDice: 11, cone: 60,  line: 120 },
  14: { pb: 6, breathDice: 11, cone: 75,  line: 150 },
  15: { pb: 6, breathDice: 12, cone: 75,  line: 150 },
  16: { pb: 6, breathDice: 13, cone: 75,  line: 150 },
  17: { pb: 7, breathDice: 13, cone: 90,  line: 180 },
  18: { pb: 7, breathDice: 14, cone: 90,  line: 180 },
  19: { pb: 7, breathDice: 15, cone: 90,  line: 180 },
  20: { pb: 8, breathDice: 16, cone: 105, line: 210 },
  21: { pb: 9,  breathDice: 20, cone: 120, line: 240 },
  22: { pb: 9,  breathDice: 25, cone: 120, line: 240 },
  23: { pb: 10, breathDice: 30, cone: 160, line: 300 },
  24: { pb: 10, breathDice: 35, cone: 160, line: 300 },
  25: { pb: 11, breathDice: 40, cone: 160, line: 500 },
  26: { pb: 11, breathDice: 45, cone: 160, line: 300 },
  27: { pb: 12, breathDice: 50, cone: 160, line: 300 },
  28: { pb: 12, breathDice: 55, cone: 160, line: 300 },
  29: { pb: 13, breathDice: 60, cone: 160, line: 300 },
  30: { pb: 13, breathDice: 80, cone: 160, line: 300 }
};

/**
 * Arcanist Spell Points by Level (Dragonflight p. 48 & p. 134)
 */
export const ARCANIST_SPELL_POINTS = {
  1: 0,
  2: 8,   3: 12,  4: 18,  5: 24,  6: 31,  7: 38,  8: 46,  9: 54,  10: 63,
  11: 72, 12: 82, 13: 92, 14: 103, 15: 114, 16: 126, 17: 138, 18: 151, 19: 164, 20: 188,
  21: 188, 22: 203, 23: 219, 24: 236, 25: 254, 26: 273, 27: 293, 28: 314, 29: 336, 30: 359
};

export const ARCANIST_SPELL_COSTS = {
  0: 0, 1: 2, 2: 3, 3: 5, 4: 6, 5: 7, 6: 9, 7: 10, 8: 11, 9: 13,
  epic1: 19, epic2: 26, epic3: 34
};

/**
 * Soul Doll Rarities (Dragon Errata)
 */
export const SOUL_DOLL_RARITIES = {
  common:    { label: "Common",    threshold: 20,       recovery: "Disintegrates (Single Use)", actionType: "action", singleUse: true  },
  uncommon:  { label: "Uncommon",  threshold: 60,       recovery: "1 day",                      actionType: "action", singleUse: false },
  rare:      { label: "Rare",      threshold: 150,      recovery: "1 hour",                     actionType: "bonus",  singleUse: false },
  veryRare:  { label: "Very Rare", threshold: 350,      recovery: "1 minute",                   actionType: "free",   singleUse: false },
  legendary: { label: "Legendary", threshold: Infinity, recovery: "None",                       actionType: "free",   singleUse: false }
};

/**
 * Dragon Errata: Hoard & Sleep Growth Requirements
 */
export const GROWTH_REQUIREMENTS = {
  young:   { gp: 10000,   years: 1,   label: "Wyrmling -> Young" },
  adult:   { gp: 80000,   years: 10,  label: "Young -> Adult"    },
  ancient: { gp: 1000000, years: 100, label: "Adult -> Ancient"  }
};

export const MAGIC_ITEM_HOARD_GP = {
  common: 20,
  uncommon: 250,
  rare: 2500,
  veryRare: 30000,
  legendary: 500000
};

/**
 * Shen's Arts (Wulong Arts)
 * All arts are usable in both forms except Destruction (which requires humanoid unarmed strikes).
 */
export const SHENS_ARTS_HUMANOID_UNARMED_ONLY = new Set([
  "destruction"
]);

export const SIZE_TO_TOKEN_DIM = {
  tiny: 0.5,
  sm: 1,
  med: 1,
  lg: 2,
  huge: 3,
  grg: 4
};

export const SHENS_ARTS_KEYS = [
  "void-perception",
  "empty-vessel",
  "hollow-steps",
  "destruction",
  "heaven-crossing-step",
  "dantian-breathing",
  "heat-haze"
];

/**
 * Dragon Mail Armor Table (Dragonflight p. 60)
 */
export const DRAGON_MAIL = {
  light:      { label: "Light Dragon Mail",       cost: 8000,    ac: 20, reqStr: 18, stealthDisadv: false, stealthPenalty: 0,   walkMod: 0,   flyMod: 0   },
  medium:     { label: "Medium Dragon Mail",      cost: 20000,   ac: 22, reqStr: 21, stealthDisadv: true,  stealthPenalty: 0,   walkMod: -10, flyMod: -20 },
  heavy:      { label: "Heavy Dragon Mail",       cost: 100000,  ac: 24, reqStr: 24, stealthDisadv: true,  stealthPenalty: -10, walkMod: -15, flyMod: -30 },
  superHeavy: { label: "Super Heavy Dragon Mail", cost: 1000000, ac: 30, reqStr: 32, stealthDisadv: true,  stealthPenalty: 0,   walkMod: -25, flyMod: -50, stealthImpossible: true }
};
