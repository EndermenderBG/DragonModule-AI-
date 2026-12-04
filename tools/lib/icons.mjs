/**
 * Curated pools of standard Foundry VTT core icons (icons/.../*.webp)
 * so compendium items have diverse, non-empty icons without excessive duplicates.
 */
export const ICON_POOLS = {
  class: [
    "icons/creatures/reptiles/dragon-horned-red.webp",
    "icons/creatures/reptiles/dragon-horned-purple.webp",
    "icons/creatures/abilities/dragon-fire-breath-orange.webp",
    "icons/creatures/abilities/dragon-strike-red.webp",
    "icons/tools/navigation/map-chart-tan.webp"
  ],
  species: [
    "icons/creatures/reptiles/dragon-horned-black.webp",
    "icons/creatures/reptiles/dragon-horned-blue.webp",
    "icons/creatures/reptiles/dragon-horned-green.webp",
    "icons/creatures/reptiles/dragon-horned-red.webp",
    "icons/creatures/reptiles/dragon-horned-white.webp",
    "icons/creatures/reptiles/dragon-horned-gold.webp",
    "icons/creatures/reptiles/dragon-horned-purple.webp",
    "icons/commodities/stone/geode-raw-purple.webp",
    "icons/commodities/gems/gem-faceted-ruby-red.webp",
    "icons/commodities/gems/gem-faceted-emerald-green.webp",
    "icons/commodities/gems/gem-faceted-sapphire-blue.webp",
    "icons/commodities/gems/gem-faceted-diamond-white.webp",
    "icons/commodities/gems/gem-faceted-amber-orange.webp",
    "icons/commodities/flowers/blossom-pink.webp",
    "icons/commodities/flowers/lotus-purple.webp",
    "icons/commodities/flowers/rose-red.webp",
    "icons/commodities/flowers/sunflower-yellow.webp"
  ],
  feat: [
    "icons/creatures/abilities/wing-bat-purple-blue.webp",
    "icons/creatures/abilities/roar-sonic-red.webp",
    "icons/creatures/claws/claw-talons-glowing-orange.webp",
    "icons/creatures/scales/dragon-scales-green.webp",
    "icons/creatures/scales/dragon-scales-red.webp",
    "icons/creatures/scales/dragon-scales-blue.webp",
    "icons/creatures/eyes/lizard-single-slit-green.webp",
    "icons/creatures/eyes/lizard-single-slit-orange.webp",
    "icons/magic/perception/eye-ringed-glow-angry-red.webp",
    "icons/magic/perception/eye-ringed-glow-angry-teal.webp",
    "icons/magic/perception/eye-tendrils-web-purple.webp",
    "icons/magic/defensive/shield-barrier-flaming-diamond-blue.webp",
    "icons/magic/defensive/shield-barrier-glowing-triangle-purple-orange.webp",
    "icons/magic/light/beam-rays-magenta-large.webp",
    "icons/magic/light/explosion-star-blue.webp",
    "icons/magic/symbols/runes-star-orange.webp",
    "icons/magic/symbols/runes-star-magenta.webp",
    "icons/magic/sonic/projectile-shock-wave-blue.webp",
    "icons/skills/melee/strike-claw-red.webp",
    "icons/skills/melee/unarmed-punch-fist-blue.webp",
    "icons/skills/movement/feet-winged-boots-glowing-yellow.webp",
    "icons/skills/movement/figure-running-gray.webp",
    "icons/sundries/books/book-eye-red.webp"
  ],
  equipment: [
    "icons/commodities/treasure/figurine-idol-gold.webp",
    "icons/commodities/treasure/figurine-jade.webp",
    "icons/equipment/chest/breastplate-scale-red.webp",
    "icons/equipment/chest/breastplate-scale-grey.webp",
    "icons/equipment/hand/gauntlet-clawed-steel.webp",
    "icons/commodities/gems/gem-faceted-radiant-purple.webp",
    "icons/commodities/gems/gem-rough-gold.webp",
    "icons/commodities/treasure/brooch-jeweled-pink.webp",
    "icons/commodities/treasure/crown-gold-gem-red.webp"
  ],
  spell: [
    "icons/magic/fire/explosion-fireball-medium-red-orange.webp",
    "icons/magic/water/barrier-ice-crystal-wall-jagged-blue.webp",
    "icons/magic/lightning/bolt-strike-blue.webp",
    "icons/magic/acid/dissolve-drip-droplet-green.webp",
    "icons/magic/death/skull-energy-light-purple.webp",
    "icons/magic/earth/lava-stone-fire-orange.webp",
    "icons/magic/control/maze-labyrinth-purple.webp",
    "icons/magic/time/hourglass-yellow-green.webp",
    "icons/magic/air/wind-tornado-funnel-blue.webp",
    "icons/magic/nature/vines-thorns-entangle-green.webp"
  ]
};

/**
 * Assign diverse icons to items in a pack, ensuring none are empty.
 * @param {Array<object>} items
 * @param {string} category
 */
export function assignDiverseIcons(items, category) {
  const pool = ICON_POOLS[category] ?? ICON_POOLS.feat;
  let idx = 0;
  for (const item of items) {
    if (!item.img || item.img === "icons/creatures/abilities/dragon-fire-breath-orange.webp" || item.img === "icons/creatures/reptiles/dragon-horned-red.webp") {
      item.img = pool[idx % pool.length];
      idx++;
    }
    // Also ensure activities don't have empty img if desired, or inherit cleanly
    for (const act of Object.values(item.system?.activities ?? {})) {
      if (!act.img) act.img = item.img;
    }
  }
  return items;
}
