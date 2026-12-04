import { makeAttackActivity, makeFeatItem, makeId, makeSaveActivity, makeUtilityActivity } from "../lib/item-factory.mjs";

const VOICE_PACK = "dragon-voice";
const ARTS_PACK = "dragon-shens-arts";

export function buildVoicePack() {
  const items = [];

  // Core Breath Weapon (Voice)
  items.push(
    makeFeatItem({
      pack: VOICE_PACK,
      key: "breath-weapon",
      name: "Voice: Breath Weapon",
      description: "<p>Exhale your elemental breath. Damage: <code>(@dragon.breathDice)d10</code> of your energy type. Save DC: <code>@dragon.dc</code>. Recharge 5–6.</p>",
      img: "icons/creatures/abilities/dragon-fire-breath-orange.webp",
      typeValue: "race",
      activities: makeSaveActivity({
        idSeed: `${VOICE_PACK}:breath-weapon:act`,
        name: "Exhale Breath Weapon",
        saveAbility: "dex",
        damageFormula: "(@dragon.breathDice)d10",
        damageTypes: ["fire"],
        templateType: "cone",
        templateSize: "@dragon.breathCone",
        usesMax: "1",
        recharge: 5
      })
    })
  );

  // Wisdoms (Dragon Errata)
  const wisdoms = [
    ["wisdom-element-change", "Wisdom: Element Change [Wyrmling]", "Bonus action: change the damage type of your Breath Weapon (chosen upon learning, cannot be psychic).", "bonus", null],
    ["wisdom-breath-bomb", "Wisdom: Breath Bomb [Wyrmling]", "Bonus action: change breath to a 20-ft. (30 ft. Adult, 60 ft. Ancient) radius explosion up to 30 ft. away.", "bonus", null],
    ["wisdom-weapon-coat", "Wisdom: Weapon Coat [Wyrmling]", "Bonus action: coat melee/unarmed strikes or 20 ammo for 1 minute. Deals +1d6 (Wyrmling) / +2d6 (Young) / +4d6 (Adult) / +6d6 (Ancient) energy damage.", "bonus", null],
    ["wisdom-charged-breath", "Wisdom: Charged Breath [Young]", "Action to charge, Action next round to release: +PB d10s to breath damage and targets roll save at disadvantage. 1-min cooldown on Charged Wisdoms.", "action", null],
    ["wisdom-charged-bombardment", "Wisdom: Charged Bombardment [Young]", "Action to charge, Action next round to release: make PB ranged attacks using Dragon Modifier (+@dragon.mod), dealing Breath Weapon damage + Dragon Modifier on hit.", "action", makeAttackActivity({ idSeed: `${VOICE_PACK}:charged-bombardment:act`, name: "Charged Bombardment", attackType: "rsak" })],
    ["wisdom-body-coat", "Wisdom: Body Coat [Young]", "Action: +1 AC, gain 10 x PB Temporary HP, melee attackers take 1d10 energy damage for 1 minute. Cannot use breath weapon while active (can recharge).", "action", makeUtilityActivity({ idSeed: `${VOICE_PACK}:body-coat:act`, name: "Activate Body Coat", activation: "action" })],
    ["wisdom-elemental-rope", "Wisdom: Elemental Rope [Young]", "Action: entangle a creature within 60 ft. for 1 min (1d10 energy damage at start of its turn, cannot move further away, advantage on melee attacks against it).", "action", null],
    ["wisdom-shape-alter", "Wisdom: Shape Alter [Young]", "Bonus action: alter the shape/area of how your breath comes out.", "bonus", null]
  ];

  for (const [key, name, desc, actType, customAct] of wisdoms) {
    const wisdomFlag = key.replace("wisdom-", "");
    const effects =
      wisdomFlag === "body-coat"
        ? [
            {
              _id: makeId(`${VOICE_PACK}:${key}:ef`),
              name: "Body Coat (+1 AC)",
              img: "icons/magic/defensive/shield-barrier-flaming-diamond-blue.webp",
              origin: `Compendium.dragon-module.${VOICE_PACK}.Item.${makeId(`${VOICE_PACK}:${key}`)}`,
              disabled: true,
              changes: [{ key: "system.attributes.ac.bonus", mode: 2, value: "1" }]
            }
          ]
        : [];

    items.push(
      makeFeatItem({
        pack: VOICE_PACK,
        key,
        name,
        description: `<p>${desc}</p>`,
        img: "icons/magic/symbols/runes-star-orange.webp",
        typeValue: "feat",
        activities: customAct || makeUtilityActivity({ idSeed: `${VOICE_PACK}:${key}:act`, name, activation: actType }),
        effects,
        flags: { wisdomKey: wisdomFlag }
      })
    );
  }

  // Primordial Sources (Dragon Errata)
  const sources = [
    ["primordial-white-young", "Primordial Source: White Dragon (Young)", "Apply Life (+PB to all healing received) or Death (weakness to cold & necrotic, half healing) to one creature for 1 minute."],
    ["primordial-white-adult", "Primordial Source: White Dragon (Adult)", "Summon a Spirit of Death (1 minute, no concentration, spell level = PB, attack mod = @dragon.mod)."],
    ["primordial-red-young", "Primordial Source: Red Dragon (Young) — Heat Up", "Keep breath inside: each time you deal fire damage, gain +5 fire damage (max +50) to your next breath or breath-bonus attack."],
    ["primordial-red-adult", "Primordial Source: Red Dragon (Adult) — Flaming Aura", "10-ft. aura for 1 minute (1/long rest): non-immune creatures gain fire weakness and take fire damage equal to PB."],
    ["primordial-brown-young", "Primordial Source: Brown Dragon (Young)", "Bonus action (uses Breath charge): consume 100 gp (500 gp for 2 effects at Adult) for +Dragon Mod damage, +2 attack, +1 AC, or Hit Die heal."],
    ["primordial-brown-adult", "Primordial Source: Brown Dragon (Adult)", "Action: destroy a Rare+ magic item from hoard to heal everyone in 100-ft. radius by your breath weapon roll."],
    ["primordial-bronze-young", "Primordial Source: Bronze Dragon (Young)", "Yellow lightning breath (DEX save vs @dragon.dc): Age Disintegration (True Necrotic), Progress (1d4+1 rounds forward), or Accelerate (Haste +1 atk, +Dragon Mod melee dmg, 1 exhaustion)."],
    ["primordial-bronze-adult", "Primordial Source: Bronze Dragon (Adult)", "Action: condense yellow lightning into a natural weapon dealing 3d10 + @dragon.mod True Necrotic damage for half PB rounds."],
    ["primordial-amethyst-young", "Primordial Source: Amethyst Dragon (Young)", "Action (1/session out of combat): analyze creature/object within 100 ft. to learn CR, approx HP, immunities, rarity, and ask 1 honest GM question."],
    ["primordial-amethyst-adult", "Primordial Source: Amethyst Dragon (Adult)", "Action (10 min, 1/free then exhaustion): psychic emanation with 1/3 HP, resistance to all non-True damage, +1d10 psychic on melee hits."]
  ];
  for (const [key, name, desc] of sources) {
    items.push(
      makeFeatItem({
        pack: VOICE_PACK,
        key,
        name,
        description: `<p>${desc}</p>`,
        img: "icons/magic/light/beam-rays-magenta-large.webp",
        typeValue: "feat"
      })
    );
  }

  return items;
}

export function buildShensArtsPack() {
  const items = [];

  const arts = [
    {
      key: "void-perception",
      name: "Void Perception",
      dragonUsable: true,
      levels: [
        [1, "Gain Blindsight 40 ft. (if less) and proficiency in Perception."],
        [2, "Gain Expertise in Perception and Blindsight increases to 100 ft."],
        [3, "Gain 30 ft. of Truesight."]
      ]
    },
    {
      key: "empty-vessel",
      name: "Empty Vessel",
      dragonUsable: false,
      levels: [
        [1, "Once per long rest, halve damage from any physical source (stacks with resistance)."],
        [2, "3/long rest halve physical damage; succeed on DEX save vs damage effect to take 0 damage."],
        [3, "3/long rest, and for one use you may ignore physical attack damage entirely."]
      ]
    },
    {
      key: "hollow-steps",
      name: "Hollow Steps",
      dragonUsable: false,
      levels: [
        [1, "1/long rest cast Pass Without Trace (self only, no V/M components)."],
        [2, "Gain 30 ft. climb speed and advantage on Stealth checks when above target."],
        [3, "Attacking in melee while hidden does not immediately reveal you (roll Stealth at Disadvantage vs Perception)."]
      ]
    },
    {
      key: "destruction",
      name: "Destruction",
      dragonUsable: false,
      levels: [
        [1, "Unarmed attacks become d6, gain Finesse, and you gain unarmed proficiency."],
        [2, "Unarmed attacks become d8 and count as magical."],
        [3, "Unarmed attacks become d10; half PB/long rest gain advantage on unarmed attack and +3d8 force damage."]
      ]
    },
    {
      key: "heaven-crossing-step",
      name: "Heaven Crossing Step",
      dragonUsable: false,
      levels: [
        [1, "PB times per combat (Bonus Action): increase base movement speed to 50 ft. until start of next turn."],
        [2, "Speed increases to 100 ft. with Jump spell effect."],
        [3, "Speed increases to 200 ft. with Jump spell effect and advantage on DEX saving throws."]
      ]
    },
    {
      key: "dantian-breathing",
      name: "Dantian Breathing",
      dragonUsable: true,
      levels: [
        [1, "Stop breathing for up to 10 minutes without repercussions."],
        [2, "Stop breathing for up to 1 hour; no longer need to eat to survive."],
        [3, "Stop breathing for up to 8 hours; no need to eat or drink; immune to mundane sickness/poison, advantage vs magical, immune to poison damage."]
      ]
    },
    {
      key: "heat-haze",
      name: "Heat Haze",
      dragonUsable: false,
      levels: [
        [1, "Reaction (1/long rest) when attacked in melee: roll Athletics vs attack roll to negate and deal 1d4 damage. Advantage grappling your size or smaller."],
        [2, "Damage increases to 2d6, or choose to grapple instead of dealing damage."],
        [3, "Grapple up to 2 sizes larger; damage increases to 3d8; 2 uses per long rest."]
      ]
    }
  ];

  for (const art of arts) {
    for (const [lvl, text] of art.levels) {
      const formNote =
        art.key === "destruction"
          ? "<p><em>Requires humanoid unarmed strikes (usable in Soul Doll form).</em></p>"
          : "<p><em>Usable in both Dragon and Soul Doll forms.</em></p>";

      const effects = [];
      const itemUuid = `Compendium.dragon-module.${ARTS_PACK}.Item.${makeId(`${ARTS_PACK}:${art.key}-lvl${lvl}`)}`;
      if (art.key === "void-perception") {
        const changes = [];
        if (lvl === 1) {
          changes.push({ key: "system.attributes.senses.ranges.blindsight", mode: 4, value: "40" });
          changes.push({ key: "system.skills.prc.value", mode: 4, value: "1" });
        } else if (lvl === 2) {
          changes.push({ key: "system.attributes.senses.ranges.blindsight", mode: 4, value: "100" });
          changes.push({ key: "system.skills.prc.value", mode: 4, value: "2" });
        } else if (lvl === 3) {
          changes.push({ key: "system.attributes.senses.ranges.truesight", mode: 4, value: "30" });
        }
        effects.push({
          _id: makeId(`${ARTS_PACK}:${art.key}-lvl${lvl}:ef`),
          name: `${art.name} (Level ${lvl})`,
          img: "icons/magic/perception/eye-ringed-glow-angry-teal.webp",
          origin: itemUuid,
          disabled: false,
          changes
        });
      } else if (art.key === "dantian-breathing" && lvl === 3) {
        effects.push({
          _id: makeId(`${ARTS_PACK}:${art.key}-lvl${lvl}:ef`),
          name: "Dantian Breathing (Poison Immunity)",
          img: "icons/magic/air/wind-tornado-funnel-blue.webp",
          origin: itemUuid,
          disabled: false,
          changes: [{ key: "system.traits.di.value", mode: 2, value: "poison" }]
        });
      }

      items.push(
        makeFeatItem({
          pack: ARTS_PACK,
          key: `${art.key}-lvl${lvl}`,
          name: `${art.name} (Level ${lvl})`,
          description: `${formNote}<p>${text}</p>`,
          img: art.dragonUsable
            ? "icons/magic/perception/eye-ringed-glow-angry-teal.webp"
            : "icons/skills/melee/unarmed-punch-fist-blue.webp",
          typeValue: "feat",
          activities: makeUtilityActivity({
            idSeed: `${ARTS_PACK}:${art.key}-lvl${lvl}:act`,
            name: `Use ${art.name} (Lvl ${lvl})`,
            activation: art.key === "heat-haze" ? "reaction" : art.key === "heaven-crossing-step" ? "bonus" : "special"
          }),
          effects,
          flags: {
            shensArtKey: art.key,
            shensArtLevel: lvl,
            dragonFormUsable: art.key !== "destruction"
          }
        })
      );
    }
  }

  return items;
}
