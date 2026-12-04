import crypto from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/**
 * Deterministic 16-character Foundry VTT document ID from a seed string.
 * @param {string} seed
 * @returns {string}
 */
export function makeId(seed) {
  const hash = crypto.createHash("sha256").update(seed).digest();
  let out = "";
  for (let i = 0; i < 16; i++) {
    out += ALPHABET[hash[i] % ALPHABET.length];
  }
  return out;
}

export function baseStats() {
  return {
    compendiumSource: null,
    duplicateSource: null,
    exportSource: null,
    coreVersion: "14.365",
    systemId: "dnd5e",
    systemVersion: "5.3.3",
    createdTime: 1700000000000,
    modifiedTime: 1700000000000,
    lastModifiedBy: "dragonmodule0000"
  };
}

export function makeSaveActivity({
  idSeed,
  name = "Save",
  activation = "action",
  saveAbility = "dex",
  dcCalculation = "formula",
  dcFormula = "@dragon.dc",
  damageFormula = "@dragon.breathDice + d10",
  damageTypes = ["fire"],
  onSave = "half",
  templateType = "cone",
  templateSize = "@dragon.breathCone",
  usesMax = "",
  recharge = null,
  chatFlavor = ""
}) {
  const id = makeId(idSeed);
  const uses = usesMax
    ? {
        spent: 0,
        max: String(usesMax),
        recovery: recharge ? [{ period: "recharge", formula: String(recharge), type: "recoverAll" }] : []
      }
    : { spent: 0, recovery: [], max: "" };

  return {
    [id]: {
      _id: id,
      type: "save",
      name,
      img: "",
      sort: 0,
      activation: { type: activation, override: false, condition: "" },
      consumption: {
        scaling: { allowed: false },
        spellSlot: false,
        targets: usesMax ? [{ type: "activityUses", value: "1", scaling: {} }] : []
      },
      description: { chatFlavor },
      duration: { units: "inst", concentration: false, override: false },
      effects: [],
      flags: {},
      range: { units: "self", override: false, special: "" },
      target: {
        template: {
          contiguous: false,
          stationary: false,
          units: "ft",
          type: templateType,
          size: String(templateSize),
          count: ""
        },
        affects: { choice: false, type: "creature", count: "", special: "" },
        override: false,
        prompt: true
      },
      uses,
      visibility: { level: { min: null, max: null }, requireAttunement: false, requireIdentification: false, requireMagic: false, identifier: "" },
      damage: {
        onSave,
        critical: { allow: false },
        parts: damageFormula
          ? [
              {
                custom: { enabled: true, formula: damageFormula },
                number: null,
                denomination: null,
                bonus: "",
                types: damageTypes,
                scaling: { number: 1 }
              }
            ]
          : []
      },
      save: {
        ability: Array.isArray(saveAbility) ? saveAbility : [saveAbility],
        dc: { calculation: dcCalculation, formula: dcFormula }
      },
      friendlySave: "default"
    }
  };
}

export function makeUtilityActivity({
  idSeed,
  name = "Activate",
  activation = "action",
  usesMax = "",
  recoveryPeriod = "",
  chatFlavor = ""
}) {
  const id = makeId(idSeed);
  const recovery = recoveryPeriod ? [{ period: recoveryPeriod, type: "recoverAll" }] : [];
  return {
    [id]: {
      _id: id,
      type: "utility",
      name,
      img: "",
      sort: 0,
      activation: { type: activation, override: false, condition: "" },
      consumption: {
        scaling: { allowed: false },
        spellSlot: false,
        targets: usesMax ? [{ type: "activityUses", value: "1", scaling: {} }] : []
      },
      description: { chatFlavor },
      duration: { units: "inst", concentration: false, override: false },
      effects: [],
      flags: {},
      range: { units: "self", override: false, special: "" },
      target: {
        template: { contiguous: false, stationary: false, units: "ft" },
        affects: { choice: false },
        override: false,
        prompt: true
      },
      uses: { spent: 0, max: String(usesMax), recovery },
      visibility: { level: { min: null, max: null }, requireAttunement: false, requireIdentification: false, requireMagic: false, identifier: "" }
    }
  };
}

export function makeAttackActivity({
  idSeed,
  name = "Attack",
  activation = "action",
  attackType = "mwak",
  ability = ""
}) {
  const id = makeId(idSeed);
  return {
    [id]: {
      _id: id,
      type: "attack",
      name,
      img: "",
      sort: 0,
      activation: { type: activation, override: false },
      consumption: { scaling: { allowed: false }, spellSlot: false, targets: [] },
      description: {},
      duration: { units: "inst", concentration: false, override: false },
      effects: [],
      flags: {},
      range: { units: "self", override: false },
      target: {
        template: { contiguous: false, stationary: false, units: "ft" },
        affects: { choice: false },
        override: false,
        prompt: true
      },
      uses: { spent: 0, recovery: [] },
      visibility: { level: {}, requireAttunement: false, requireIdentification: false, requireMagic: false },
      attack: {
        ability,
        critical: {},
        flat: false,
        type: { value: attackType === "mwak" || attackType === "rwak" ? "melee" : "spell", classification: "weapon" }
      },
      attackMode: "oneHanded",
      ammunition: "",
      attackRollPerTarget: "default",
      fumbleThreshold: 1,
      damage: { critical: {}, includeBase: true, parts: [] }
    }
  };
}

export function makeFeatItem({
  pack,
  key,
  name,
  description,
  img = "icons/creatures/abilities/dragon-fire-breath-orange.webp",
  typeValue = "feat",
  subtype = "",
  requirements = "",
  activities = {},
  effects = [],
  flags = {},
  uses = { spent: 0, recovery: [], max: "" },
  properties = []
}) {
  const _id = makeId(`${pack}:${key}`);
  return {
    _id,
    name,
    type: "feat",
    img,
    system: {
      description: { value: description, chat: "" },
      source: { custom: "Dragonflight / Monarchia", revision: 1, rules: "2024" },
      uses,
      type: { value: typeValue, subtype },
      prerequisites: { items: [], repeatable: false, level: null },
      properties,
      requirements,
      identifier: key,
      activities,
      advancement: {},
      crewed: false,
      enchant: {}
    },
    effects,
    folder: null,
    sort: 0,
    ownership: { default: 0 },
    flags: { "dragon-module": flags },
    _stats: baseStats()
  };
}

export function makeNaturalWeapon({
  pack,
  key,
  name,
  description,
  img,
  formula,
  damageType,
  reach = 5,
  naturalKey
}) {
  const _id = makeId(`${pack}:${key}`);
  return {
    _id,
    name,
    type: "weapon",
    img,
    system: {
      description: { value: description, chat: "" },
      unidentified: { description: "" },
      source: { custom: "Dragonflight", revision: 1, rules: "2024" },
      identifier: key,
      container: null,
      quantity: 1,
      weight: { value: 0, units: "lb" },
      price: { value: 0, denomination: "gp" },
      rarity: "",
      attunement: "",
      attuned: false,
      equipped: true,
      identified: true,
      proficient: 1,
      mastery: "",
      properties: [],
      type: { value: "natural", baseItem: "" },
      range: { units: "ft", value: null, long: null, reach },
      damage: {
        base: {
          types: [damageType],
          custom: { enabled: true, formula },
          scaling: { number: 1 },
          number: null,
          denomination: null,
          bonus: ""
        },
        versatile: { types: [], custom: { enabled: false }, scaling: { number: 1 } }
      },
      uses: { spent: 0, recovery: [], max: "" },
      activities: makeAttackActivity({ idSeed: `${pack}:${key}:atk`, name })
    },
    effects: [],
    folder: null,
    sort: 0,
    ownership: { default: 0 },
    flags: { "dragon-module": { naturalWeapon: naturalKey } },
    _stats: baseStats()
  };
}

export function makeEquipmentItem({
  pack,
  key,
  name,
  description,
  img = "icons/commodities/treasure/gem-faceted-blue.webp",
  typeValue = "trinket",
  rarity = "uncommon",
  price = 0,
  weight = 1,
  attunement = "required",
  armorValue = null,
  strengthReq = 0,
  stealthDisadv = false,
  activities = {},
  effects = [],
  flags = {}
}) {
  const _id = makeId(`${pack}:${key}`);
  const properties = [];
  if (stealthDisadv) properties.push("stealthDisadvantage");

  return {
    _id,
    name,
    type: "equipment",
    img,
    system: {
      description: { value: description, chat: "" },
      unidentified: { description: "" },
      source: { custom: "Dragonflight / Monarchia", revision: 1, rules: "2024" },
      identifier: key,
      container: null,
      quantity: 1,
      weight: { value: weight, units: "lb" },
      price: { value: price, denomination: "gp" },
      rarity,
      attunement,
      attuned: false,
      equipped: false,
      identified: true,
      proficient: 1,
      properties,
      type: { value: typeValue, baseItem: "" },
      armor: armorValue !== null ? { value: armorValue, dex: 0, magicalBonus: null } : { value: null, dex: null, magicalBonus: null },
      strength: strengthReq,
      uses: { spent: 0, recovery: [], max: "" },
      activities
    },
    effects,
    folder: null,
    sort: 0,
    ownership: { default: 0 },
    flags: { "dragon-module": flags },
    _stats: baseStats()
  };
}

export function makeSpellItem({
  pack,
  key,
  name,
  description,
  tier,
  school,
  castingTime = "action",
  rangeValue = 120,
  rangeUnits = "ft",
  durationValue = null,
  durationUnits = "inst",
  concentration = false,
  components = ["vocal", "somatic", "material"],
  materials = "",
  img = "icons/magic/fire/explosion-fireball-medium-red-orange.webp",
  activities = {}
}) {
  const _id = makeId(`${pack}:${key}`);
  const spCost = tier === 1 ? 19 : tier === 2 ? 26 : 34;
  return {
    _id,
    name: `${name} (Tier ${tier} Epic)`,
    type: "spell",
    img,
    system: {
      description: {
        value: `<p><strong>Tier ${tier} Epic Spell</strong> (Cost: ${spCost} Spell Points)</p>${description}`,
        chat: ""
      },
      source: { custom: "Dragonflight Appendix: Epic Spells", revision: 1, rules: "2024" },
      identifier: key,
      level: 9,
      school,
      properties: concentration ? [...components, "concentration"] : components,
      materials: { value: materials, consumed: false, cost: 0, supply: 0 },
      activation: { type: castingTime, value: 1, condition: "" },
      duration: { value: durationValue, units: durationUnits },
      range: { value: rangeValue, long: null, units: rangeUnits },
      method: "spell",
      prepared: 2,
      uses: { spent: 0, recovery: [], max: "" },
      activities
    },
    effects: [],
    folder: null,
    sort: 0,
    ownership: { default: 0 },
    flags: { "dragon-module": { epicSpellTier: tier, spellPointCost: spCost } },
    _stats: baseStats()
  };
}
