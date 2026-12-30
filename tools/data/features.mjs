import { makeFeatItem, makeId, makeNaturalWeapon, makeSaveActivity, makeUtilityActivity } from "../lib/item-factory.mjs";

const PACK = "dragon-features";

export function buildFeaturesPack() {
  const items = [];

  // 1. Natural Weapons
  items.push(
    makeNaturalWeapon({
      pack: PACK,
      key: "bite",
      name: "Bite",
      description: "<p>Natural Bite weapon. Damage and reach scale automatically with unaltered Constitution, Draconic Instinct (Power), and Enhanced Natural Weaponry.</p>",
      img: "icons/creatures/abilities/fangs-teeth-bite-red.webp",
      formula: "1d12 + @mod",
      damageType: "piercing",
      reach: 5,
      naturalKey: "bite"
    }),
    makeNaturalWeapon({
      pack: PACK,
      key: "claw",
      name: "Claw",
      description: "<p>Natural Claw weapon. Damage and reach scale automatically with unaltered Constitution, Draconic Instinct (Power), and Enhanced Natural Weaponry.</p>",
      img: "icons/creatures/claws/claw-talons-glowing-red.webp",
      formula: "1d8 + @mod",
      damageType: "slashing",
      reach: 5,
      naturalKey: "claw"
    }),
    makeNaturalWeapon({
      pack: PACK,
      key: "tail",
      name: "Tail",
      description: "<p>Natural Tail weapon (unlocked at Large size / CON 18+, or earlier with Power instinct). Damage and reach scale automatically.</p>",
      img: "icons/creatures/abilities/tail-swipe-green.webp",
      formula: "1d8 + @mod",
      damageType: "bludgeoning",
      reach: 15,
      naturalKey: "tail"
    })
  );

  // 2. Body Types (Dragonflight pp. 10-11 + Dragon Errata)
  const bodyTypes = [
    {
      key: "body-wyrm",
      name: "Body Type: Wyrm",
      desc: "<p><strong>Dexterous Claws.</strong> Your front claws possess an opposable thumb and flexible joints, allowing you to hold and manipulate objects, structures, and magic items.</p><p><strong>Dragon Errata:</strong> Your natural weapons count as Finesse weapons. If you choose the Cunning option for Draconic Instinct, you add your Dexterity bonus twice to your natural weapon's damage.</p>"
    },
    {
      key: "body-land-drake",
      name: "Body Type: Land Drake",
      desc: "<p><strong>Flightless.</strong> You do not possess a flying speed.</p><p><strong>Mighty Form.</strong> Your ability score maximum for Strength, Dexterity, and Constitution is always increased by 2, and you increase two of those ability scores by 2, up to your ability score maximum.</p><p><strong>Dragon Errata:</strong> You gain a burrowing speed of 20 feet (halved through stone or bedrock).</p>"
    },
    {
      key: "body-wind-serpent",
      name: "Body Type: Wind Serpent",
      desc: "<p><strong>Mystic Flight.</strong> Your flying speed gains the hover trait, and you are weightless unless you choose not to be.</p><p><strong>Dragon Errata:</strong> You can use Disengage, Dash, or Dodge as a bonus action once per short or long rest (or as a free action if you are of the Imperator Paradigm).</p>"
    },
    {
      key: "body-wyvern",
      name: "Body Type: Wyvern",
      desc: "<p><strong>Mighty Wings.</strong> Your base flying speed is increased by 30 feet.</p><p><strong>Dragon Errata:</strong> You can cast <em>Gust of Wind</em> once per day (Dragon Save DC). Its area increases by 10 ft length and 5 ft width for every age category.</p>"
    }
  ];
  for (const bt of bodyTypes) {
    items.push(
      makeFeatItem({
        pack: PACK,
        key: bt.key,
        name: bt.name,
        description: bt.desc,
        img: "icons/creatures/reptiles/dragon-horned-blue.webp",
        typeValue: "race",
        flags: { bodyType: bt.key.replace("body-", "") }
      })
    );
  }

  // 3. Draconic Instincts (Dragonflight p. 44)
  items.push(
    makeFeatItem({
      pack: PACK,
      key: "instinct-cunning",
      name: "Draconic Instinct: Cunning",
      description: "<p>While not wearing armor, your AC is <strong>13 + Dexterity modifier</strong>, and your speed is calculated as though you were one size category larger. Your natural weapons are finesse weapons, you are proficient in Dexterity saving throws, and your Dragon Save DC uses <strong>Dexterity</strong>.</p>",
      img: "icons/creatures/eyes/lizard-single-slit-green.webp",
      typeValue: "class",
      effects: [
        {
          _id: makeId(`${PACK}:instinct-cunning:ef`),
          name: "Draconic Instinct: Cunning",
          img: "icons/creatures/eyes/lizard-single-slit-green.webp",
          origin: `Compendium.dragon-module.${PACK}.Item.${makeId(`${PACK}:instinct-cunning`)}`,
          disabled: false,
          changes: [{ key: "system.abilities.dex.proficient", mode: 5, value: "1" }]
        }
      ],
      flags: { instinct: "cunning" }
    }),
    makeFeatItem({
      pack: PACK,
      key: "instinct-power",
      name: "Draconic Instinct: Power",
      description: "<p>Your natural weapon attacks deal damage and have reach as though you were one size category larger. Your carrying capacity is doubled, and your Dragon Save DC uses <strong>Strength</strong>.</p>",
      img: "icons/creatures/abilities/dragon-strike-red.webp",
      typeValue: "class",
      flags: { instinct: "power" }
    }),
    makeFeatItem({
      pack: PACK,
      key: "instinct-survival",
      name: "Draconic Instinct: Survival",
      description: "<p>Your hit point maximum increases by 2, and increases by an additional 2 HP whenever you gain a level. You recover all your Hit Dice when you finish a long rest instead of half, and your Dragon Save DC uses <strong>Constitution</strong>.</p>",
      img: "icons/creatures/scales/dragon-scales-green.webp",
      typeValue: "class",
      flags: { instinct: "survival" }
    })
  );

  // 4. Core Class Features & Age Categories
  const coreFeatures = [
    ["age-wyrmling", "Age Category: Wyrmling", "<p>1st-level Dragon. Natural Armor 17, Ability Cap 21, Blindsight 10 ft., Darkvision 60 ft. Age Restricted: cannot advance to 7th level until reaching Young age (6th level + 10,000 gp hoard + 1 year sleep).</p>"],
    ["age-young", "Age Category: Young", "<p>7th-level Dragon. +1 to four ability scores by 2, Ability Cap 25, Natural Armor 18, Blindsight 30 ft., Darkvision 120 ft. Age Restricted: cannot advance to 13th level until reaching Adult age (12th level + 80,000 gp hoard + 10 years sleep).</p>"],
    ["age-adult", "Age Category: Adult", "<p>13th-level Dragon. Increase four ability scores by 1, Ability Cap 28, Natural Armor 19, Frightful Presence, and Legendary Dragon (solo/NPC) or Dragonflight Founding (group). Age Restricted: cannot advance to 19th level until reaching Ancient age (18th level + 1,000,000 gp hoard + 100 years sleep).</p>"],
    ["age-ancient", "Age Category: Ancient", "<p>19th-level Dragon. Increase three ability scores by 2, Ability Cap 30, Natural Armor 21, Expanded Legendary Actions / Expanded Dragonflight Formations.</p>"],
    ["age-great-wyrm", "Age Category: Great Wyrm", "<p>21st-level Epic Dragon. Ability Cap 40, Timeless, Draconic Superiority (Epic Advantage/Disadvantage), Mythic Resistance, Immensity (31+ CON).</p>"],
    ["hoard", "Hoard", "<p>Your hoard is essential to your growth and health. Track coins, valuables, and magic items (Common 20 gp, Uncommon 250 gp, Rare 2,500 gp, Very Rare 30,000 gp, Legendary 500,000 gp).</p>"],
    ["multiattack", "Multiattack", "<p><strong>4th Level:</strong> 1 Bite or Tail + 1 Claw.<br><strong>9th Level:</strong> 1 Bite or Tail + 2 Claw.<br><strong>14th Level:</strong> 1 Bite + 2 Claw + 1 Tail.</p>"],
    ["frightful-presence", "Frightful Presence", "<p>Forgo one attack during Attack action: each creature of your choice within 120 ft. must succeed on a Wisdom save (DC <code>@dragon.dc</code>) or be frightened for 1 minute.</p>", makeSaveActivity({ idSeed: `${PACK}:frightful-presence:act`, name: "Frightful Presence", saveAbility: "wis", damageFormula: "", templateType: "sphere", templateSize: "120" })]
  ];
  for (const [key, name, desc, acts] of coreFeatures) {
    items.push(
      makeFeatItem({
        pack: PACK,
        key,
        name,
        description: desc,
        typeValue: "class",
        activities: acts || {}
      })
    );
  }

  // 5. Dragon Feats (Dragonflight pp. 59-63 + Dragon Errata Arcane Learning)
  const dragonFeats = [
    ["arcane-learning", "Arcane Learning", "Arcanist paradigm", "<p><strong>Dragon Errata:</strong> Learn spells from scrolls (consumes scroll) and spellbooks (1 day per spell level). You can memorize up to 1 + Int modifier spells this way.</p>"],
    ["ambush-master", "Ambush Master", "Dexterity 21+", "<p>Remain hidden until end of turn or action when moving; benefit from cover as though one size category smaller.</p>"],
    ["blessing-of-the-platinum-king", "Blessing of the Platinum King", "17th level; metallic dragon", "<p>Critical hits against you become normal hits; add force to your energy type(s); your children inherit this feat.</p>"],
    ["blood-of-the-dragonqueen", "Blood of the Dragonqueen", "17th level; chromatic dragon", "<p>Grow an additional head; use breath weapon twice before recharge (recharges 1 use per 5-6); unleash a second breath weapon as part of the same action.</p>"],
    ["chameleon-scales", "Chameleon Scales", "", "<p>Bonus action: lightly obscured while stationary. Action: invisible while stationary. Change scale colors freely.</p>"],
    ["channel-breath", "Channel Breath", "", "<p>Channel your breath weapon for up to 1 minute (using your action each turn), reorienting as you move. Recharges on a long rest.</p>"],
    ["deadly-toxins", "Deadly Toxins", "Poison energy type", "<p>Deal direct HP loss instead of poison damage (bypassing resistances/immunities); creatures immune to poisoned condition instead have advantage on saves against yours.</p>"],
    ["demolisher", "Demolisher", "Huge size or larger", "<p>Spend 20 ft. of movement (no action) to deal 20 bludgeoning damage to a structure or unattended object within 5 ft.</p>"],
    ["divine-attunement", "Divine Attunement", "Arcanist paradigm", "<p>Spellcasting ability becomes Wisdom; learn/replace Arcanist spells from Cleric or Druid spell lists; know Wisdom modifier bonus spells.</p>"],
    ["dracolichdom", "Dracolichdom", "Adult+; evil alignment", "<p>Apply dracolich template; advance age by consuming a dragon soul via 1-hour ritual instead of slumbering; add necrotic to your energy type(s).</p>"],
    ["draconic-wanderer", "Draconic Wanderer", "", "<p>+10 ft. walking speed, ignore nonmagical difficult terrain, gain burrowing, climbing, or swimming speed equal to walking speed.</p>"],
    ["dragon-armor", "Dragon Armor", "", "<p>Proficiency with Dragon Mail (Light, Medium, Heavy, Super Heavy).</p>"],
    ["dragonsong", "Dragonsong", "", "<p>Proficiency in Performance. Action: sing magical dragonsong (300 ft. radius, Cha save vs <code>@dragon.dc</code>) cursing non-dragons to take psychic damage equal to your level whenever they attack or cast a spell (bonus action each turn to sustain).</p>"],
    ["extraordinary-talents", "Extraordinary Talents", "", "<p>Gain proficiency (or expertise if already proficient) in three skills other than Perception or Performance.</p>"],
    ["heavy-hitter", "Heavy Hitter", "Strength 25+", "<p>Roll natural weapon critical hit dice three times instead of twice.</p>"],
    ["hybrid-physiology", "Hybrid Physiology", "Adult+", "<p>Manifest physical traits, skill proficiencies, energy type, breath weapon, and family trait of another dragon species (or +2 to a non-highest ability if same family).</p>"],
    ["keeled-scales", "Keeled Scales", "", "<p>After a long rest, gain temporary HP equal to 10 x Constitution modifier.</p>"],
    ["large-and-in-charge", "Large and in Charge", "Large size+", "<p>Advantage on melee attacks against smaller creatures; cannot be pushed, pulled, or teleported against your will by smaller creatures.</p>"],
    ["legendary-leader", "Legendary Leader", "Imperator paradigm; 12th level", "<p>Reaction: allow ally within 120 ft. to reroll a failed save. Allies within 120 ft. can use your proficiency bonus instead of their own.</p>"],
    ["mighty-roar", "Mighty Roar", "Knight paradigm", "<p>Forgo a Bite attack to utter a deafening roar at one creature within 120 ft. (Con save vs <code>@dragon.dc</code> or permanently deafened and stunned until start of its next turn).</p>"],
    ["monstrous-regeneration", "Monstrous Regeneration", "Constitution 21+", "<p>At the start of each turn, regain HP equal to your Constitution modifier (suppressed 24h if reduced to 0 HP). Regrow severed limbs on long rest.</p>"],
    ["ruby-facet", "Ruby Facet", "17th level; gem dragon", "<p>Become a Ruby Dragon: prismatic energy type, resistance to acid/cold/fire/force/lightning/necrotic/poison/thunder, and 120-ft. radius psionic sphere secondary breath weapon.</p>"],
    ["sharp-and-pointy", "Sharp and Pointy", "", "<p>Creatures have disadvantage on Strength checks against you; Reaction when hit in melee to deal half damage taken back to attacker.</p>"],
    ["slithering-coils", "Slithering Coils", "Dexterity 21+", "<p>Walking speed does not provoke opportunity attacks; move through spaces up to 2 sizes smaller; Tail hit can grapple & restrain (no action).</p>"],
    ["small-but-fierce", "Small but Fierce", "Medium size or smaller", "<p>Advantage on attacks vs larger creatures; Reaction to halve damage from larger creature's attack; size no longer increases from Constitution.</p>"],
    ["specialized-senses", "Specialized Senses", "", "<p>Double darkvision and blindsight ranges; double proficiency bonus on Perception; gain Avarice (120 ft.), Predatory Instincts (60 ft.), or Scent (1,000 ft.).</p>"],
    ["venomous-anatomy", "Venomous Anatomy", "", "<p>Immune to poisoned condition; piercing natural weapon hits can inject venom (Con save vs <code>@dragon.dc</code> or poisoned 1 hour).</p>"]
  ];
  for (const [key, name, req, desc] of dragonFeats) {
    items.push(
      makeFeatItem({
        pack: PACK,
        key,
        name,
        requirements: req,
        description: desc,
        img: "icons/skills/melee/strike-claw-red.webp",
        typeValue: "feat"
      })
    );
  }

  // 6. Dragonflight Formations (p. 58)
  const formations = [
    ["formation-arcane-blessing", "Formation: Arcane Blessing", "Roll 1d4 and add to spell attack or spell save DC once per round."],
    ["formation-brilliant-strategies", "Formation: Brilliant Strategies", "Dragonflight can use a bonus action for Help, Search, or Use Object."],
    ["formation-coordinated-movements", "Formation: Coordinated Movements", "When one member moves, others within 120 ft. can use a reaction to move half speed toward them."],
    ["formation-enduring-life", "Formation: Enduring Life", "When a member would be killed, instead petrifies into diamond (immune to all but force) for 24h then revives at 1 HP (1/month)."],
    ["formation-energy-storm", "Formation: Energy Storm", "Energy damage dice rolls of 1 or 2 count as 3."],
    ["formation-furious-assault", "Formation: Furious Assault", "Whenever a member takes the Attack action, they make one additional Claw attack."],
    ["formation-inspired-spirits", "Formation: Inspired Spirits", "Once per round per member, grant self advantage on an attack roll or ability check before result is known."],
    ["formation-rip-and-tear", "Formation: Rip and Tear", "Reduce target to 0 HP with weapon attack to tear it to ruins."],
    ["formation-scaled-bulwark", "Formation: Scaled Bulwark", "Reduce weapon attack damage taken by 10 (minimum 1)."],
    ["formation-vengeful-fangs", "Formation: Vengeful Fangs", "Critical hits against a member provoke an opportunity attack from that member."]
  ];
  for (const [key, name, desc] of formations) {
    items.push(
      makeFeatItem({
        pack: PACK,
        key,
        name,
        description: `<p><strong>Dragonflight Formation (Optional Rule):</strong> ${desc}</p>`,
        img: "icons/creatures/abilities/wing-bat-purple-blue.webp",
        typeValue: "supernaturalGift"
      })
    );
  }

  return items;
}
