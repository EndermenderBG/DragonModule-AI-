import {
  AGE_CATEGORIES,
  ARCANIST_SPELL_POINTS,
  DRAGON_PROGRESSION,
  MAGIC_ITEM_HOARD_GP,
  SHENS_ARTS_HUMANOID_UNARMED_ONLY,
  SIZE_TIERS,
  SIZE_TO_TOKEN_DIM
} from "./constants.mjs";

/**
 * Compute ability modifier using standard 5e / Epic 31-40 table (Dragonflight p. 133).
 * @param {number} score
 * @returns {number}
 */
export function getAbilityMod(score) {
  return Math.floor((Number(score || 10) - 10) / 2);
}

/**
 * Determine total Dragon level (Dragon class + Great Wyrm class if split, capped at 30).
 * @param {object} actorLike - Foundry Actor or mock { items, system }
 * @returns {number}
 */
export function getDragonLevel(actorLike) {
  const items = actorLike?.items ?? [];
  let total = 0;
  for (const item of items) {
    if (item.type === "class") {
      const id = (item.system?.identifier || item.name || "").toLowerCase();
      if (id === "dragon" || id === "great-wyrm" || id === "great wyrm") {
        total += Number(item.system?.levels || 0);
      }
    }
  }
  return Math.min(30, Math.max(0, total));
}

/**
 * Get the Dragon Paradigm ("arcanist", "knight", "imperator", or null).
 * @param {object} actorLike
 * @returns {string|null}
 */
export function getDragonParadigm(actorLike) {
  const items = actorLike?.items ?? [];
  for (const item of items) {
    if (item.type === "subclass") {
      const id = (item.system?.identifier || item.name || "").toLowerCase();
      if (id.includes("arcanist")) return "arcanist";
      if (id.includes("knight")) return "knight";
      if (id.includes("imperator")) return "imperator";
    }
  }
  return null;
}

/**
 * Check if actor has a feature/feat by identifier or lowercase name substring.
 * @param {object} actorLike
 * @param {string} key
 * @returns {boolean}
 */
export function hasFeature(actorLike, key) {
  const target = key.toLowerCase();
  const items = actorLike?.items ?? [];
  for (const item of items) {
    const id = (item.system?.identifier || "").toLowerCase();
    const name = (item.name || "").toLowerCase();
    if (id === target || name === target || name.includes(target)) {
      return true;
    }
  }
  return false;
}

/**
 * Get the Age Category object for a given dragon level (1-30).
 * @param {number} dragonLevel
 * @returns {typeof AGE_CATEGORIES[number]}
 */
export function getAgeCategory(dragonLevel) {
  const lvl = Math.max(1, Math.min(30, Number(dragonLevel || 1)));
  return AGE_CATEGORIES.find((a) => lvl >= a.minLevel && lvl <= a.maxLevel) ?? AGE_CATEGORIES[0];
}

/**
 * Get progression row (PB, breathDice, cone, line) for a dragon level (1-30).
 * @param {number} dragonLevel
 */
export function getProgressionForLevel(dragonLevel) {
  const lvl = Math.max(1, Math.min(30, Number(dragonLevel || 1)));
  return DRAGON_PROGRESSION[lvl];
}

/**
 * Get base size tier index (0..5) from unaltered Constitution score.
 * Applies "Small but Fierce" (caps at Medium, index 1).
 * @param {number} unalteredCon
 * @param {object} [opts]
 * @param {boolean} [opts.smallButFierce]
 * @returns {number}
 */
export function getSizeTierIndex(unalteredCon, opts = {}) {
  const con = Math.max(1, Number(unalteredCon || 10));
  let idx = SIZE_TIERS.findIndex((t) => con >= t.minCon && con <= t.maxCon);
  if (idx === -1) idx = con >= 31 ? 5 : 0;
  if (opts.smallButFierce && idx > 1) idx = 1;
  return idx;
}

/**
 * Compute effective size, speeds, and natural weapon stats from unaltered CON & traits.
 * @param {number} unalteredCon
 * @param {object} [opts]
 * @param {string} [opts.instinct] - "cunning" | "power" | "survival" | null
 * @param {string} [opts.bodyType] - "wyrm" | "land-drake" | "wind-serpent" | "wyvern" | null
 * @param {boolean} [opts.smallButFierce]
 * @param {boolean} [opts.draconicWanderer]
 * @param {boolean} [opts.enhancedNaturalWeaponry] - Great Wyrm Draconic Ascension (+2 dice)
 * @param {boolean} [opts.soulDollActive]
 * @param {number} [opts.dragonLevel]
 */
export function computeDragonPhysicalProfile(unalteredCon, opts = {}) {
  const baseIdx = getSizeTierIndex(unalteredCon, { smallButFierce: opts.smallButFierce });
  const baseTier = SIZE_TIERS[baseIdx];

  // Cunning: speed calculated as one size category larger
  const speedIdx = opts.instinct === "cunning" ? Math.min(SIZE_TIERS.length - 1, baseIdx + 1) : baseIdx;
  const speedTier = SIZE_TIERS[speedIdx];

  // Power: natural weapon damage & reach as one size category larger
  const weaponIdx = opts.instinct === "power" ? Math.min(SIZE_TIERS.length - 1, baseIdx + 1) : baseIdx;
  const weaponTier = SIZE_TIERS[weaponIdx];

  let walkSpeed = speedTier.walkSpeed + (opts.draconicWanderer ? 10 : 0);
  let flySpeed = speedTier.flySpeed;
  let burrowSpeed = 0;
  let hover = false;

  if (opts.bodyType === "land-drake") {
    flySpeed = 0;
    burrowSpeed = 20; // Dragon Errata: Land Drakes gain 20 ft burrow speed
  } else if (opts.bodyType === "wyvern") {
    flySpeed += 30; // Mighty Wings: +30 ft base fly speed
  } else if (opts.bodyType === "wind-serpent") {
    hover = true; // Mystic Flight
  }

  // Immensity (31+ CON): +5 ft reach per 2 points beyond 31
  const con = Number(unalteredCon || 10);
  const immensityReachBonus = con > 31 ? Math.floor((con - 31) / 2) * 5 : 0;

  const extraDice = opts.enhancedNaturalWeaponry ? 2 : 0;
  const addDice = (diceStr, bonus) => {
    if (!diceStr || !bonus) return diceStr;
    const m = /^(\d+)d(\d+)$/.exec(diceStr);
    return m ? `${Number(m[1]) + bonus}d${m[2]}` : diceStr;
  };

  const bite = weaponTier.bite
    ? {
        ...weaponTier.bite,
        dice: addDice(weaponTier.bite.dice, extraDice),
        reach: weaponTier.bite.reach + immensityReachBonus
      }
    : null;
  const claw = weaponTier.claw
    ? {
        ...weaponTier.claw,
        dice: addDice(weaponTier.claw.dice, extraDice),
        reach: weaponTier.claw.reach + immensityReachBonus
      }
    : null;
  const tail = weaponTier.tail
    ? {
        ...weaponTier.tail,
        dice: addDice(weaponTier.tail.dice, extraDice),
        reach: weaponTier.tail.reach + immensityReachBonus
      }
    : null;

  if (opts.soulDollActive) {
    return {
      sizeKey: "med",
      sizeLabel: "Medium (Soul Doll)",
      isImmense: false,
      walkSpeed: 30,
      flySpeed: 0,
      burrowSpeed: 0,
      hover: false,
      naturalWeaponsActive: false,
      bite,
      claw,
      tail
    };
  }

  return {
    sizeKey: baseTier.dnd5eSize,
    sizeLabel: baseTier.label,
    isImmense: baseTier.key === "immense",
    walkSpeed,
    flySpeed,
    burrowSpeed,
    hover,
    naturalWeaponsActive: true,
    bite,
    claw,
    tail
  };
}

/**
 * Compute Dragon Save DC and Dragon Modifier (Dragonflight p. 44, Dragon Errata).
 * @param {object} params
 * @param {number} params.pb
 * @param {number} params.strMod
 * @param {number} params.dexMod
 * @param {number} params.conMod
 * @param {number} params.chaMod
 * @param {number} params.wisMod
 * @param {string|null} params.instinct - "cunning" | "power" | "survival"
 * @param {boolean} [params.highArcanist] - 20th level Arcanist can use spell save DC
 * @param {boolean} [params.divineAttunement] - Arcanist feat changes spellcasting ability to WIS
 */
export function computeDragonDCAndMod({
  pb,
  strMod,
  dexMod,
  conMod,
  chaMod = 0,
  wisMod = 0,
  instinct = "survival",
  highArcanist = false,
  divineAttunement = false
}) {
  let abilityMod = conMod;
  if (instinct === "cunning") abilityMod = dexMod;
  else if (instinct === "power") abilityMod = strMod;

  if (highArcanist) {
    const spellMod = divineAttunement ? wisMod : chaMod;
    if (spellMod > abilityMod) abilityMod = spellMod;
  }

  const dc = 8 + pb + abilityMod;
  const mod = pb + abilityMod;
  return { dc, mod, abilityMod };
}

/**
 * Compute expected Dragon HP maximum (2d12 per level 1-20, 10d12 per level 21-30).
 * @param {object} params
 * @param {number} params.dragonLevel
 * @param {number} params.conMod
 * @param {boolean} [params.hasSurvival] - +2 HP per dragon level
 * @param {boolean} [params.hasEpicSentinel] - Great Wyrm Hit Dice become d20s (avg 11 per die -> 110 per GW level, plus retroactive +8/die -> +16 per 1-20 level? Uses 10d20 avg 105)
 * @param {boolean} [params.useAverage] - default true
 */
export function computeExpectedDragonHP({
  dragonLevel,
  conMod,
  hasSurvival = false,
  hasEpicSentinel = false,
  useAverage = true
}) {
  const lvl = Math.max(0, Math.min(30, Number(dragonLevel || 0)));
  if (lvl === 0) return 0;

  const normalLevels = Math.min(20, lvl);
  const gwLevels = Math.max(0, lvl - 20);

  // Level 1: 24 + 2*CON; Levels 2-20: 2d12 (avg 13) + 2*CON
  // If Epic Code of the Sentinel (22+): Hit Dice become d20s (avg 10.5 -> 21 per 2d20, 105 per 10d20)
  let normalHP = 0;
  if (normalLevels >= 1) {
    const lvl1Base = hasEpicSentinel ? 40 : 24;
    const perLvlBase = hasEpicSentinel ? 21 : (useAverage ? 13 : 13);
    normalHP = lvl1Base + 2 * conMod + (normalLevels - 1) * (perLvlBase + 2 * conMod);
  }

  const gwPerLvlBase = hasEpicSentinel ? 105 : 65; // 10d12 avg = 65, 10d20 avg = 105
  const gwHP = gwLevels * (gwPerLvlBase + 10 * conMod);

  const survivalBonus = hasSurvival ? 2 * lvl : 0;
  return Math.max(1, normalHP + gwHP + survivalBonus);
}

/**
 * Compute Natural Armor AC (Dragonflight pp. 44-46).
 * @param {object} params
 * @param {number} params.dragonLevel
 * @param {number} params.dexMod
 * @param {string|null} params.instinct
 * @param {boolean} [params.soulDollActive]
 */
export function computeNaturalArmor({ dragonLevel, dexMod, instinct, soulDollActive = false }) {
  if (soulDollActive) return 10 + dexMod;
  if (instinct === "cunning") return 13 + dexMod;
  return getAgeCategory(dragonLevel).naturalArmor;
}

/**
 * Determine whether a Shen's Art is usable in the current form.
 * Outdated Dragon-form restriction removed; only Destruction requires humanoid unarmed strikes.
 * @param {string} artIdentifier
 * @param {boolean} isDragonForm - true when NOT in Soul Doll / humanoid form
 * @returns {boolean}
 */
export function isShensArtUsable(artIdentifier, isDragonForm) {
  if (!isDragonForm) return true;
  const normalized = String(artIdentifier || "").toLowerCase().trim();
  return !SHENS_ARTS_HUMANOID_UNARMED_ONLY.has(normalized);
}

/**
 * Compute Imperator Plan of Attack dice count (2..10, or 20..40 with Deadly Precision).
 * @param {number} dragonLevel
 * @param {boolean} [hasDeadlyPrecision]
 * @returns {number}
 */
export function getPlanOfAttackCount(dragonLevel, hasDeadlyPrecision = false) {
  const lvl = Math.max(1, Number(dragonLevel || 1));
  if (hasDeadlyPrecision || lvl >= 22) {
    if (lvl >= 30) return 40;
    if (lvl >= 26) return 30;
    if (lvl >= 22) return 20;
  }
  if (lvl >= 20) return 10;
  if (lvl >= 14) return 8;
  if (lvl >= 10) return 6;
  if (lvl >= 6) return 4;
  return 2;
}

/**
 * Compute Imperator Plan of Attack bonus damage dice (d10 for Imperator, d8 for allies).
 * @param {number} dragonLevel
 * @param {boolean} [hasDeadlyPrecision]
 * @param {number} [dieSize] - 10 for Imperator, 8 for allies
 * @returns {string}
 */
export function getPlanOfAttackDice(dragonLevel, hasDeadlyPrecision = false, dieSize = 10) {
  return `${getPlanOfAttackCount(dragonLevel, hasDeadlyPrecision)}d${dieSize}`;
}

/**
 * Get Foundry token width/height for a dnd5e size key.
 * @param {string} sizeKey
 * @returns {number}
 */
export function getTokenDimensionForSize(sizeKey) {
  return SIZE_TO_TOKEN_DIM[sizeKey] ?? 1;
}

/**
 * Compute Arcanist max spell points for a given dragon level (1-30).
 * @param {number} dragonLevel
 * @returns {number}
 */
export function getArcanistMaxSpellPoints(dragonLevel) {
  const lvl = Math.max(1, Math.min(30, Number(dragonLevel || 1)));
  return ARCANIST_SPELL_POINTS[lvl] ?? 0;
}

/**
 * Compute Hoard Value in GP from coins and magic items (Dragon Errata).
 * @param {object} params
 * @param {object} [params.currency] - { pp, gp, ep, sp, cp }
 * @param {Array<{rarity?: string, price?: number, quantity?: number, inHoard?: boolean}>} [params.items]
 * @returns {{ coinGp: number, itemGp: number, totalGp: number }}
 */
export function calculateHoardValue({ currency = {}, items = [] }) {
  const coinGp =
    Number(currency.pp || 0) * 10 +
    Number(currency.gp || 0) +
    Number(currency.ep || 0) * 0.5 +
    Number(currency.sp || 0) * 0.1 +
    Number(currency.cp || 0) * 0.01;

  let itemGp = 0;
  for (const item of items) {
    const qty = Number(item.quantity ?? 1);
    const rarityKey = item.rarity === "veryRare" || item.rarity === "very rare" ? "veryRare" : item.rarity;
    if (rarityKey && MAGIC_ITEM_HOARD_GP[rarityKey]) {
      itemGp += MAGIC_ITEM_HOARD_GP[rarityKey] * qty;
    } else if (item.price) {
      itemGp += Number(item.price) * qty;
    }
  }

  return {
    coinGp: Math.floor(coinGp),
    itemGp: Math.floor(itemGp),
    totalGp: Math.floor(coinGp + itemGp)
  };
}
