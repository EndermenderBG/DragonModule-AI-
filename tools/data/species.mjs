import { baseStats, makeFeatItem, makeId, makeSaveActivity } from "../lib/item-factory.mjs";

const PACK = "dragon-species";

const SPECIES_DEFS = [
  // Chromatic (pp. 21-23)
  { key: "black", name: "Black Dragon", family: "Chromatic", energy: "acid", shape: "line", save: "dex", skills: ["prc", "ste"] },
  { key: "blue", name: "Blue Dragon", family: "Chromatic", energy: "lightning", shape: "line", save: "dex", skills: ["ath", "prc"] },
  { key: "brown", name: "Brown Dragon", family: "Chromatic", energy: "slashing", shape: "line", save: "con", skills: ["ath", "prc"], special: "Flensing slashing breath; chooses acid/cold/fire/lightning/poison for energy effects; resistance to all 5 instead of immunity." },
  { key: "green", name: "Green Dragon", family: "Chromatic", energy: "poison", shape: "cone", save: "con", skills: ["dec", "prc"] },
  { key: "orange", name: "Orange Dragon", family: "Chromatic", energy: "necrotic", shape: "line", save: "con", skills: ["ath", "prc"], special: "Necrotic tongue attack against each target in area; reduces HP maximum on failed CON save." },
  { key: "purple", name: "Purple Dragon", family: "Chromatic", energy: "force", shape: "line", save: "wis", skills: ["arc", "prc"], special: "Antimagic breath: on failed WIS save, all spells end or target takes force damage (target's choice)." },
  { key: "red", name: "Red Dragon", family: "Chromatic", energy: "fire", shape: "cone", save: "dex", skills: ["itm", "prc"] },
  { key: "white", name: "White Dragon", family: "Chromatic", energy: "cold", shape: "cone", save: "con", skills: ["prc", "sur"] },
  { key: "yellow", name: "Yellow Dragon", family: "Chromatic", energy: "psychic", shape: "cone", save: "int", skills: ["ins", "prc"], special: "Target failing INT save chooses to take psychic damage or be stunned until end of its next turn." },

  // Metallic (pp. 25-26)
  { key: "adamantine", name: "Adamantine Dragon", family: "Metallic", energy: "radiant", shape: "line", save: "dex", skills: ["itm", "prc"], special: "Deals breath damage to unattended objects/structures and disintegrates them at 0 HP." },
  { key: "brass", name: "Brass Dragon", family: "Metallic", energy: "fire", shape: "line", save: "dex", skills: ["prc", "per"] },
  { key: "bronze", name: "Bronze Dragon", family: "Metallic", energy: "lightning", shape: "line", save: "dex", skills: ["ins", "prc"] },
  { key: "copper", name: "Copper Dragon", family: "Metallic", energy: "acid", shape: "line", save: "dex", skills: ["dec", "prc"] },
  { key: "gold", name: "Gold Dragon", family: "Metallic", energy: "fire", shape: "cone", save: "dex", skills: ["prc", "per"] },
  { key: "quicksilver", name: "Quicksilver Dragon", family: "Metallic", energy: "lightning", shape: "cone", save: "dex", skills: ["dec", "prc"] },
  { key: "silver", name: "Silver Dragon", family: "Metallic", energy: "cold", shape: "cone", save: "con", skills: ["arc", "prc"] },
  { key: "steel", name: "Steel Dragon", family: "Metallic", energy: "poison", shape: "cone", save: "con", skills: ["ins", "prc"] },

  // Gem (pp. 26-30)
  { key: "amethyst", name: "Amethyst Dragon", family: "Gem", energy: "force", shape: "cone", save: "con", skills: ["his", "prc"] },
  { key: "crystal", name: "Crystal Dragon", family: "Gem", energy: "radiant", shape: "cone", save: "con", skills: ["prc", "per"] },
  { key: "emerald", name: "Emerald Dragon", family: "Gem", energy: "thunder", shape: "cone", save: "con", skills: ["prc", "per"] },
  { key: "obsidian", name: "Obsidian Dragon", family: "Gem", energy: "fire", shape: "cone", save: "dex", skills: ["dec", "prc"], special: "Molten rock breath deals half damage and coats failed targets (fire damage equal to CON score at start of turn; Medicine check vs Dragon DC to remove)." },
  { key: "sapphire", name: "Sapphire Dragon", family: "Gem", energy: "thunder", shape: "line", save: "dex", skills: ["prc", "per"] },
  { key: "topaz", name: "Topaz Dragon", family: "Gem", energy: "acid", shape: "cone", save: "con", skills: ["itm", "prc"], special: "Dehydrating vapor breath: flesh-and-blood targets gain 2 levels of exhaustion on failed save." },

  // Orchid (pp. 30-34)
  { key: "carnation", name: "Carnation Dragon", family: "Orchid", energy: "lightning", shape: "cone", save: "dex", skills: ["nat", "prc"], special: "Special Breaths: Conductive Gas (cone, lightning vulnerability) & Shock Pollen (line, charged with lightning)." },
  { key: "lily", name: "Lily Dragon", family: "Orchid", energy: "radiant", shape: "cone", save: "con", skills: ["prc", "per"], special: "Special Breaths: Blast Pollen (cone, fire+radiant hazard) & Psychedelic Gas (cone, poisoned/hallucinating)." },
  { key: "lotus", name: "Lotus Dragon", family: "Orchid", energy: "acid", shape: "line", save: "dex", skills: ["itm", "prc"], special: "Special Breaths: Acidic Mist (line, double to objects) & Extreme Allergens (cone, sneezing/coughing/watery eyes)." },
  { key: "paradise", name: "Paradise Dragon", family: "Orchid", energy: "radiant", shape: "cone", save: "wis", skills: ["prf", "per"], special: "Special Breaths: Hypnotic Pollen (cone, charmed+incapacitated) & Kaleidoscopic Blast (line, prismatic d8 damage)." },
  { key: "rose", name: "Rose Dragon", family: "Orchid", energy: "fire", shape: "cone", save: "con", skills: ["dec", "per"], special: "Special Breaths: Chloral Venom (line, no healing + vulnerable) & Flame Pollen (cone, fire + ground hazard)." },
  { key: "sun", name: "Sun Dragon", family: "Orchid", energy: "radiant", shape: "cone", save: "con", skills: ["acr", "prc"], special: "Special Breaths: Luminescent Pollen (cone, ignites on damage) & Sunflare (cone, permanently blinded)." },

  // Unique (pp. 34-35)
  { key: "dracolithid", name: "Dracolithid (Brain-Eater Dragon)", family: "Unique", energy: "psychic", shape: "cone", save: "int", skills: ["ins", "prc"], special: "Special Attack: Extract Brain on grappled/incapacitated target. Telepathy 120 ft." },
  { key: "feral", name: "Feral Dragon", family: "Unique", energy: "thunder", shape: "cone", save: "con", skills: ["prc", "ste"], special: "Battle Roar (120 ft. CON save or permanently deafened & prone) & Stealthy Movement." },
  { key: "imperial", name: "Imperial Dragon", family: "Unique", energy: "force", shape: "line", save: "dex", skills: ["ath", "prc"], special: "Heavy Armor (take 0 damage if 10 or less) & Overpowering Breath Weapon (fail by 10+ takes double damage)." },
  { key: "song", name: "Song Dragon", family: "Unique", energy: "thunder", shape: "cone", save: "con", skills: ["prc", "prf"], special: "Ancient Dragonsong (300 ft. WIS save or dance)." },
  { key: "wyld", name: "Wyld Dragon", family: "Unique", energy: "fire", shape: "cone", save: "dex", skills: ["nat", "prc"], special: "Emerald Flame (damages enemies or heals allies) & Wyldwalker." }
];

export function buildSpeciesPack() {
  const items = [];

  for (const sp of SPECIES_DEFS) {
    const _id = makeId(`${PACK}:${sp.key}`);
    const traitGrantIds = [];
    if (sp.family === "Chromatic") traitGrantIds.push(`Compendium.dragon-module.${PACK}.Item.${makeId(`${PACK}:trait-primal-might`)}`);
    if (sp.family === "Orchid") traitGrantIds.push(`Compendium.dragon-module.${PACK}.Item.${makeId(`${PACK}:trait-toxic-pheromones`)}`);

    const immunityChanges =
      sp.family !== "Orchid" && sp.key !== "brown"
        ? [{ key: "system.traits.di.value", mode: 2, value: sp.energy }]
        : sp.key === "brown"
          ? ["acid", "cold", "fire", "lightning", "poison"].map((t) => ({ key: "system.traits.dr.value", mode: 2, value: t }))
          : [];

    const desc = `
      <p><strong>Family:</strong> ${sp.family} Dragon</p>
      <p><strong>Breath Weapon:</strong> ${sp.shape.toUpperCase()} (${sp.save.toUpperCase()} save)</p>
      <p><strong>Energy Type:</strong> ${sp.energy}</p>
      ${sp.special ? `<p><strong>Special:</strong> ${sp.special}</p>` : ""}
    `;

    const advancement = [
      {
        _id: makeId(`${PACK}:${sp.key}:asi`),
        type: "AbilityScoreImprovement",
        configuration: {
          points: 4,
          fixed: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
          cap: 2,
          locked: []
        },
        value: { type: "asi" },
        title: "Starting Ability Score Increase (+2 to two scores)"
      },
      {
        _id: makeId(`${PACK}:${sp.key}:skills`),
        type: "Trait",
        configuration: {
          grants: sp.skills.map((s) => `skills:${s}`),
          mode: "default",
          allowReplacements: false,
          choices: []
        },
        value: { chosen: [] },
        title: "Species Skill Proficiencies"
      }
    ];

    if (traitGrantIds.length > 0) {
      advancement.push({
        _id: makeId(`${PACK}:${sp.key}:family`),
        type: "ItemGrant",
        configuration: {
          items: traitGrantIds.map((uuid) => ({ uuid, optional: false })),
          optional: false,
          spell: null
        },
        value: {},
        title: `${sp.family} Family Trait`
      });
    }

    items.push({
      _id,
      name: sp.name,
      type: "race",
      img: "icons/creatures/reptiles/dragon-horned-red.webp",
      system: {
        description: { value: desc, chat: "" },
        source: { custom: "Dragonflight Ch. 1", revision: 1, rules: "2024" },
        identifier: sp.key,
        advancement,
        movement: { burrow: null, climb: null, fly: 60, swim: null, walk: 30, units: "ft", hover: false },
        senses: { darkvision: 60, blindsight: 10, tremorsense: null, truesight: null, units: "ft", special: "" },
        type: { value: "dragon", subtype: sp.family, custom: "" }
      },
      effects: immunityChanges.length
        ? [
            {
              _id: makeId(`${PACK}:${sp.key}:imm`),
              name: `${sp.name} Immunities`,
              img: "icons/creatures/reptiles/dragon-horned-red.webp",
              origin: `Compendium.dragon-module.${PACK}.Item.${_id}`,
              disabled: false,
              changes: immunityChanges
            }
          ]
        : [],
      folder: null,
      sort: 0,
      ownership: { default: 0 },
      flags: {
        "dragon-module": {
          speciesKey: sp.key,
          family: sp.family,
          energyType: sp.energy,
          breathShape: sp.shape,
          breathSave: sp.save
        }
      },
      _stats: baseStats()
    });
  }

  // Family Traits & Boons
  items.push(
    makeFeatItem({
      pack: PACK,
      key: "trait-primal-might",
      name: "Family Trait: Primal Might (Chromatic)",
      description: "<p>Gain proficiency in a saving throw of your choice (or expertise if already proficient).</p>",
      typeValue: "race"
    }),
    makeFeatItem({
      pack: PACK,
      key: "trait-toxic-pheromones",
      name: "Family Trait: Toxic Pheromones (Orchid)",
      description: "<p><strong>Strange Anatomy:</strong> You do not gain immunity to your energy type.<br><strong>Toxic Pheromones:</strong> Bonus action to bloom for 1 hour (1/long rest). Radius: 15/30/60/120/300 ft. by age. Choose Affection, Despair, Poison, Rage, or Tranquility.</p>",
      typeValue: "race",
      activities: makeSaveActivity({
        idSeed: `${PACK}:trait-toxic-pheromones:act`,
        name: "Toxic Pheromones",
        activation: "bonus",
        saveAbility: "con",
        damageFormula: "",
        templateType: "sphere",
        templateSize: "30",
        usesMax: "1"
      })
    })
  );

  // Psionic Boons (Gem Dragons)
  const boons = [
    ["boon-levitation", "Psionic Boon: Levitation", "<p>While not incapacitated, your flying speed gains hover and you are immune to the prone condition.</p>"],
    ["boon-mental-fortress", "Psionic Boon: Mental Fortress", "<p>You add psychic damage to your energy type(s).</p>"],
    ["boon-psychic-spells", "Psionic Boon: Psychic Spells", "<p>Cast spells without any components other than material components with a listed cost.</p>"],
    ["boon-telekinesis", "Psionic Boon: Telekinesis", "<p>Telekinetically manipulate unattended objects within 300 ft. weighing no more than you (concentration).</p>"],
    ["boon-telepathy", "Psionic Boon: Telepathy", "<p>Gain telepathy out to 120 ft.</p>"]
  ];
  for (const [key, name, desc] of boons) {
    items.push(makeFeatItem({ pack: PACK, key, name, description: desc, typeValue: "race" }));
  }

  // Metallic Secondary Breath Weapons
  const secondary = [
    ["secondary-corrosive", "Secondary Breath: Corrosive Breath", "dex", "0", "On failed DEX save, -5 AC for 1 minute (action to wipe off)."],
    ["secondary-dispelling", "Secondary Breath: Dispelling Breath", "wis", "0", "Spell effects end if 10 + spell level < Dragon Save DC."],
    ["secondary-hurricane", "Secondary Breath: Hurricane Breath", "str", "0", "On failed STR save, thrown to end of breath area and knocked prone."],
    ["secondary-necrotizing", "Secondary Breath: Necrotizing Breath", "con", "0", "On failed CON save, HP max reduced to current HP."],
    ["secondary-obscuring", "Secondary Breath: Obscuring Breath", "con", "(@dragon.level)d4", "Cloud heavily obscures for 1 min; 1d4 energy damage per Dragon level."],
    ["secondary-paralyzing", "Secondary Breath: Paralyzing Breath", "con", "0", "On failed CON save, paralyzed for 1 min (repeat save at end of turn)."],
    ["secondary-sleep", "Secondary Breath: Sleep Breath", "con", "0", "On failed CON save, unconscious for 10 minutes."],
    ["secondary-slowing", "Secondary Breath: Slowing Breath", "con", "0", "On failed CON save, slowed for 1 minute."],
    ["secondary-weakening", "Secondary Breath: Weakening Breath", "str", "0", "On failed STR save, disadvantage on STR attacks, checks, and saves for 1 min."]
  ];
  for (const [key, name, save, dmg, desc] of secondary) {
    items.push(
      makeFeatItem({
        pack: PACK,
        key,
        name,
        description: `<p>${desc}</p>`,
        typeValue: "race",
        activities: makeSaveActivity({
          idSeed: `${PACK}:${key}:act`,
          name,
          saveAbility: save,
          damageFormula: dmg === "0" ? "" : dmg,
          damageTypes: ["acid"],
          usesMax: "1",
          recharge: 5
        })
      })
    );
  }

  return items;
}
