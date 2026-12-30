import { DRAGON_MAIL, MODULE_ID } from "../rules/constants.mjs";
import {
  calculateHoardValue,
  computeDragonDCAndMod,
  computeDragonPhysicalProfile,
  computeExpectedDragonHP,
  computeNaturalArmor,
  getAbilityMod,
  getAgeCategory,
  getDragonLevel,
  getDragonParadigm,
  getPlanOfAttackDice,
  getProgressionForLevel,
  hasFeature
} from "../rules/calculator.mjs";

/**
 * Detect Dragon Instinct ("cunning", "power", "survival") on an actor.
 */
export function getDragonInstinct(actor) {
  if (hasFeature(actor, "instinct-cunning") || hasFeature(actor, "cunning")) return "cunning";
  if (hasFeature(actor, "instinct-power") || hasFeature(actor, "power")) return "power";
  if (hasFeature(actor, "instinct-survival") || hasFeature(actor, "survival")) return "survival";
  return null;
}

/**
 * Detect Body Type ("wyrm", "land-drake", "wind-serpent", "wyvern") on an actor.
 */
export function getDragonBodyType(actor) {
  if (hasFeature(actor, "body-land-drake") || hasFeature(actor, "land drake")) return "land-drake";
  if (hasFeature(actor, "body-wind-serpent") || hasFeature(actor, "wind serpent")) return "wind-serpent";
  if (hasFeature(actor, "body-wyvern") || hasFeature(actor, "wyvern")) return "wyvern";
  if (hasFeature(actor, "body-wyrm") || hasFeature(actor, "wyrm")) return "wyrm";
  return "wyrm";
}

/**
 * Detect Dragon Energy Type from actor species/flags.
 */
export function getDragonEnergyType(actor) {
  const flagEnergy = actor.getFlag(MODULE_ID, "energyType");
  if (flagEnergy) return flagEnergy;

  const species = actor.items.find((i) => i.type === "race");
  const speciesEnergy = species?.getFlag(MODULE_ID, "energyType");
  if (speciesEnergy) return speciesEnergy;

  const name = (species?.name || "").toLowerCase();
  if (name.includes("black") || name.includes("copper") || name.includes("topaz") || name.includes("lotus")) return "acid";
  if (name.includes("blue") || name.includes("bronze") || name.includes("quicksilver") || name.includes("carnation")) return "lightning";
  if (name.includes("green") || name.includes("steel")) return "poison";
  if (name.includes("red") || name.includes("brass") || name.includes("gold") || name.includes("obsidian") || name.includes("rose") || name.includes("wyld")) return "fire";
  if (name.includes("white") || name.includes("silver")) return "cold";
  if (name.includes("orange")) return "necrotic";
  if (name.includes("purple") || name.includes("amethyst") || name.includes("imperial")) return "force";
  if (name.includes("yellow") || name.includes("dracolithid")) return "psychic";
  if (name.includes("adamantine") || name.includes("crystal") || name.includes("lily") || name.includes("paradise") || name.includes("sun")) return "radiant";
  if (name.includes("emerald") || name.includes("sapphire") || name.includes("feral") || name.includes("song")) return "thunder";
  return "fire";
}

/**
 * Build _dragonProfile on an Actor (safe to call in both prepareBaseData and prepareDerivedData).
 */
function buildDragonProfile(actor) {
  const dragonLevel = getDragonLevel(actor);
  if (dragonLevel <= 0) return null;

  const age = getAgeCategory(dragonLevel);
  const prog = getProgressionForLevel(dragonLevel);
  const instinct = getDragonInstinct(actor);
  const bodyType = getDragonBodyType(actor);
  const paradigm = getDragonParadigm(actor);
  const soulDollActive = Boolean(actor.getFlag(MODULE_ID, "soulDoll.active"));

  const unalteredCon = Number(
    actor._source?.system?.abilities?.con?.value ?? actor.system.abilities?.con?.value ?? 10
  );

  const profile = computeDragonPhysicalProfile(unalteredCon, {
    instinct,
    bodyType,
    smallButFierce: hasFeature(actor, "small-but-fierce") || hasFeature(actor, "small but fierce"),
    draconicWanderer: hasFeature(actor, "draconic-wanderer") || hasFeature(actor, "draconic wanderer"),
    enhancedNaturalWeaponry: hasFeature(actor, "enhanced-natural-weaponry") || hasFeature(actor, "enhanced natural weaponry"),
    soulDollActive,
    dragonLevel
  });

  const abilities = actor.system?.abilities ?? {};
  const modOf = (k) => abilities[k]?.mod ?? getAbilityMod(abilities[k]?.value ?? 10);
  const pb = actor.system?.attributes?.prof ?? prog.pb;

  const { dc, mod } = computeDragonDCAndMod({
    pb,
    strMod: modOf("str"),
    dexMod: modOf("dex"),
    conMod: modOf("con"),
    chaMod: modOf("cha"),
    wisMod: modOf("wis"),
    instinct,
    highArcanist: paradigm === "arcanist" && dragonLevel >= 20,
    divineAttunement: hasFeature(actor, "divine-attunement") || hasFeature(actor, "divine attunement")
  });

  const hoardItems = actor.items
    .filter((i) => i.getFlag(MODULE_ID, "inHoard") || i.system?.rarity)
    .map((i) => ({
      rarity: i.system?.rarity,
      price: i.system?.price?.value,
      quantity: i.system?.quantity ?? 1
    }));
  const hoard = calculateHoardValue({
    currency: actor.system?.currency,
    items: hoardItems
  });

  const soulDollExtraAttacks = dragonLevel >= 14 ? 3 : dragonLevel >= 9 ? 2 : dragonLevel >= 4 ? 1 : 0;
  const planOfAttackDice = getPlanOfAttackDice(
    dragonLevel,
    hasFeature(actor, "deadly-precision") || hasFeature(actor, "deadly precision")
  );

  return {
    level: dragonLevel,
    ageCategory: age.key,
    ageLabel: age.label,
    paradigm,
    instinct,
    bodyType,
    energyType: getDragonEnergyType(actor),
    soulDollActive,
    soulDollExtraAttacks,
    planOfAttackDice,
    physical: profile,
    dc,
    mod,
    breathDice: prog.breathDice + (hasFeature(actor, "enhanced-draconic-energy") ? 4 : 0),
    breathCone: prog.cone,
    breathLine: prog.line,
    hoardTotal: hoard.totalGp
  };
}

/**
 * Register libWrapper hooks for Actor and Item data preparation.
 */
export function registerActorScalingHooks() {
  // 1. Base Data: Ability Score Caps + Dragonflight Proficiency Bonus + initial _dragonProfile
  libWrapper.register(
    MODULE_ID,
    "CONFIG.Actor.documentClass.prototype.prepareBaseData",
    function (wrapped, ...args) {
      wrapped(...args);
      const dragonLevel = getDragonLevel(this);
      if (dragonLevel <= 0) {
        this._dragonProfile = null;
        return;
      }

      const age = getAgeCategory(dragonLevel);
      const bodyType = getDragonBodyType(this);
      const prog = getProgressionForLevel(dragonLevel);

      if (game.settings.get(MODULE_ID, "autoDragonProficiency")) {
        // Set ability score maximums by Age Category (+2 STR/DEX/CON for Land Drake)
        for (const [key, ability] of Object.entries(this.system.abilities ?? {})) {
          let max = age.abilityMax;
          if (bodyType === "land-drake" && ["str", "dex", "con"].includes(key)) {
            max += 2;
          }
          ability.max = Math.max(ability.max ?? 20, max);
        }
        // Override proficiency bonus before derived data runs
        if (this.system.attributes) {
          this.system.attributes.prof = prog.pb;
        }
      }

      // Populate _dragonProfile early so embedded Items/Activities can resolve @dragon.* during prepareDerivedData
      this._dragonProfile = buildDragonProfile(this);

      // Set Natural Armor (17/18/19/21 or 13+DEX for Cunning) in prepareBaseData so dnd5e adds ac.bonus (e.g. Cloak of Protection)
      const ac = this.system.attributes?.ac;
      if (ac && (ac.calc === "default" || ac.calc === "natural")) {
        const equippedArmor = this.items.find(
          (i) => i.type === "equipment" && i.system.equipped && ["light", "medium", "heavy"].includes(i.system.type?.value)
        );
        const soulDollActive = Boolean(this.getFlag(MODULE_ID, "soulDoll.active"));
        if (!equippedArmor && !soulDollActive) {
          const dexMod = getAbilityMod(this.system.abilities?.dex?.value ?? 10);
          const natAC = computeNaturalArmor({
            dragonLevel,
            dexMod,
            instinct: this._dragonProfile?.instinct,
            soulDollActive: false
          });
          ac.calc = "natural";
          ac.flat = natAC;
          this._dragonBaseNatAC = natAC;
        }
      }
    },
    "WRAPPER"
  );

  // 2. Derived Data: CON-based Size, Speeds, Senses, Natural Armor, Dragon DC/Mod
  libWrapper.register(
    MODULE_ID,
    "CONFIG.Actor.documentClass.prototype.prepareDerivedData",
    function (wrapped, ...args) {
      wrapped(...args);
      const dragonLevel = getDragonLevel(this);
      if (dragonLevel <= 0) return;

      const age = getAgeCategory(dragonLevel);
      const prog = getProgressionForLevel(dragonLevel);
      const instinct = getDragonInstinct(this);
      const bodyType = getDragonBodyType(this);
      const paradigm = getDragonParadigm(this);
      const soulDollActive = Boolean(this.getFlag(MODULE_ID, "soulDoll.active"));

      // Re-assert Dragon PB in case dnd5e overwrote it during prepareDerivedData
      if (game.settings.get(MODULE_ID, "autoDragonProficiency") && this.system.attributes) {
        this.system.attributes.prof = prog.pb;
      }

      // Apply 2d12 (1-20) / 10d12 (21-30) Dragon HP Max
      if (game.settings.get(MODULE_ID, "autoDragonHP") && this.system.attributes?.hp) {
        const conMod = this.system.abilities?.con?.mod ?? 0;
        const hasSurvival = hasFeature(this, "instinct-survival") || hasFeature(this, "survival");
        const hasEpicSentinel = hasFeature(this, "epic-code-of-the-sentinel") || hasFeature(this, "epic code of the sentinel");
        const expectedHP = computeExpectedDragonHP({
          dragonLevel,
          conMod,
          hasSurvival,
          hasEpicSentinel,
          useAverage: true
        });
        if (expectedHP > 0) {
          this.system.attributes.hp.max = expectedHP;
        }
      }

      // Unaltered CON: use _source.system.abilities.con.value if available
      const unalteredCon = Number(
        this._source?.system?.abilities?.con?.value ?? this.system.abilities?.con?.value ?? 10
      );

      const profile = computeDragonPhysicalProfile(unalteredCon, {
        instinct,
        bodyType,
        smallButFierce: hasFeature(this, "small-but-fierce") || hasFeature(this, "small but fierce"),
        draconicWanderer: hasFeature(this, "draconic-wanderer") || hasFeature(this, "draconic wanderer"),
        enhancedNaturalWeaponry: hasFeature(this, "enhanced-natural-weaponry") || hasFeature(this, "enhanced natural weaponry"),
        soulDollActive,
        dragonLevel
      });

      if (game.settings.get(MODULE_ID, "autoScaleCon")) {
        if (this.system.traits) {
          this.system.traits.size = profile.sizeKey;
        }
        if (this.system.attributes?.movement) {
          const mv = this.system.attributes.movement;
          mv.walk = Math.max(mv.walk ?? 0, profile.walkSpeed);
          if (!soulDollActive) {
            mv.fly = profile.flySpeed;
            if (profile.burrowSpeed > 0) mv.burrow = Math.max(mv.burrow ?? 0, profile.burrowSpeed);
            if (profile.hover) mv.hover = true;
          } else {
            mv.fly = 0;
            mv.hover = false;
          }
        }
        // Senses (Age Category + Specialized Senses)
        if (!soulDollActive && this.system.attributes?.senses) {
          const senses = this.system.attributes.senses;
          const senseRanges = senses.ranges ?? senses;
          const mult = hasFeature(this, "specialized-senses") || hasFeature(this, "specialized senses") ? 2 : 1;
          senseRanges.blindsight = Math.max(senseRanges.blindsight ?? 0, age.blindsight * mult);
          senseRanges.darkvision = Math.max(senseRanges.darkvision ?? 0, age.darkvision * mult);
        }
      }

      // Natural Armor / Dragon Mail check
      if (this.system.attributes?.ac) {
        const ac = this.system.attributes.ac;
        const dexMod = this.system.abilities?.dex?.mod ?? 0;
        const strScore = this.system.abilities?.str?.value ?? 10;
        const equippedArmor = this.items.find(
          (i) => i.type === "equipment" && i.system.equipped && ["light", "medium", "heavy", "armor"].includes(i.system.type?.value)
        );

        if (!equippedArmor && !soulDollActive && (ac.calc === "default" || ac.calc === "natural")) {
          const natAC = computeNaturalArmor({ dragonLevel, dexMod, instinct, soulDollActive: false });
          const baseNatAC = this._dragonBaseNatAC ?? natAC;
          if (natAC !== baseNatAC) {
            ac.flat = natAC;
            ac.value = (ac.value ?? natAC) + (natAC - baseNatAC);
          }
        } else if (equippedArmor) {
          const mailKey = equippedArmor.getFlag(MODULE_ID, "dragonMailType");
          if (mailKey && DRAGON_MAIL[mailKey]) {
            const spec = DRAGON_MAIL[mailKey];
            if (strScore < spec.reqStr) {
              // Dragonflight p. 60: If you do not have Required Strength, gain no benefit and speed is halved
              ac.value = computeNaturalArmor({ dragonLevel, dexMod, instinct, soulDollActive });
              if (this.system.attributes?.movement) {
                this.system.attributes.movement.walk = Math.floor((this.system.attributes.movement.walk || 30) / 2);
                this.system.attributes.movement.fly = Math.floor((this.system.attributes.movement.fly || 0) / 2);
              }
            } else {
              ac.value = Math.max(ac.value ?? 10, spec.ac);
              if (this.system.attributes?.movement) {
                this.system.attributes.movement.walk = Math.max(0, (this.system.attributes.movement.walk || 0) + spec.walkMod);
                this.system.attributes.movement.fly = Math.max(0, (this.system.attributes.movement.fly || 0) + spec.flyMod);
              }
            }
          }
        }
      }

      // Refresh _dragonProfile with final derived ability modifiers
      this._dragonProfile = buildDragonProfile(this);
    },
    "WRAPPER"
  );

  // 3. Roll Data: expose @dragon.* for Activities, DAE, Midi-QOL
  libWrapper.register(
    MODULE_ID,
    "CONFIG.Actor.documentClass.prototype.getRollData",
    function (wrapped, ...args) {
      const data = wrapped(...args);
      if (this._dragonProfile) {
        data.dragon = {
          level: this._dragonProfile.level,
          ageCategory: this._dragonProfile.ageCategory,
          dc: this._dragonProfile.dc,
          mod: this._dragonProfile.mod,
          breathDice: this._dragonProfile.breathDice,
          breathCone: this._dragonProfile.breathCone,
          breathLine: this._dragonProfile.breathLine,
          energyType: this._dragonProfile.energyType,
          soulDollActive: this._dragonProfile.soulDollActive ? 1 : 0,
          soulDollExtraAttacks: this._dragonProfile.soulDollExtraAttacks,
          planOfAttackDice: this._dragonProfile.planOfAttackDice,
          hoardTotal: this._dragonProfile.hoardTotal
        };
      }
      return data;
    },
    "WRAPPER"
  );

  // 4. Natural Weapon Item Scaling (Bite, Claw, Tail)
  libWrapper.register(
    MODULE_ID,
    "CONFIG.Item.documentClass.prototype.prepareDerivedData",
    function (wrapped, ...args) {
      wrapped(...args);
      if (!this.actor || !this.actor._dragonProfile) return;
      if (this.type !== "weapon" || this.system?.type?.value !== "natural") return;
      if (!game.settings.get(MODULE_ID, "autoScaleCon")) return;

      const natKey = (this.getFlag(MODULE_ID, "naturalWeapon") || this.system?.identifier || this.name || "").toLowerCase();
      let slot = null;
      if (natKey.includes("bite")) slot = "bite";
      else if (natKey.includes("claw")) slot = "claw";
      else if (natKey.includes("tail")) slot = "tail";
      if (!slot) return;

      const dp = this.actor._dragonProfile;
      const spec = dp.physical[slot];

      // Suppress natural weapons in Soul Doll form
      if (dp.soulDollActive || !spec) {
        this.system.equipped = false;
        return;
      }

      const isCunning = dp.instinct === "cunning";
      const isWyrm = dp.bodyType === "wyrm";

      // Finesse for Cunning or Wyrm (Dragon Errata)
      if ((isCunning || isWyrm) && this.system.properties instanceof Set) {
        this.system.properties.add("fin");
      }

      // Reach
      if (this.system.range) {
        this.system.range.reach = spec.reach;
      }

      // Damage formula: dice + @mod (+ @abilities.dex.mod extra for Wyrm + Cunning per Dragon Errata)
      if (this.system.damage?.base) {
        const extraWyrmDex = isWyrm && isCunning ? " + @abilities.dex.mod" : "";
        let formula = `${spec.dice} + @mod${extraWyrmDex}`;
        if (spec.energyDice) {
          formula += ` + ${spec.energyDice}[${dp.energyType}]`;
        }
        this.system.damage.base.custom = {
          enabled: true,
          formula
        };
        this.system.damage.base.types = new Set([spec.type]);
      }
    },
    "WRAPPER"
  );
}
