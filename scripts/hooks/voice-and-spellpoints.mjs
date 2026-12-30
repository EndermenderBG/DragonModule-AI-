import { ARCANIST_SPELL_COSTS, ARCANIST_SPELL_POINTS, MODULE_ID } from "../rules/constants.mjs";
import { getArcanistMaxSpellPoints, getDragonLevel, getDragonParadigm } from "../rules/calculator.mjs";

/**
 * Configure dnd5e-spellpoints world settings for Arcanist Spellcasting if active.
 */
export async function configureSpellPointsSettingsForArcanist() {
  if (!game.user.isGM || !game.modules.get("dnd5e-spellpoints")?.active) return;

  const current = game.settings.get("dnd5e-spellpoints", "settings") ?? {};
  const leveledProgressionFormula = { ...(current.leveledProgressionFormula ?? {}) };
  for (let lvl = 1; lvl <= 30; lvl++) {
    leveledProgressionFormula[lvl] = String(ARCANIST_SPELL_POINTS[lvl] ?? 0);
  }

  const spellPointsCosts = { ...(current.spellPointsCosts ?? {}) };
  for (let sl = 0; sl <= 9; sl++) {
    spellPointsCosts[sl] = String(ARCANIST_SPELL_COSTS[sl] ?? sl);
  }

  await game.settings.set("dnd5e-spellpoints", "settings", {
    ...current,
    spFormula: "DMG_CUSTOM",
    spUseLeveled: true,
    leveledProgressionFormula,
    spellPointsCosts
  });
}

/**
 * Sync an Arcanist Dragon actor's Spell Points item/resource max (especially for Levels 21-30).
 * @param {Actor} actor
 */
export async function syncArcanistSpellPoints(actor) {
  if (!actor) return;
  const dragonLevel = getDragonLevel(actor);
  const paradigm = getDragonParadigm(actor);
  if (paradigm !== "arcanist" || dragonLevel < 2) return;

  const maxSP = getArcanistMaxSpellPoints(dragonLevel);
  const spItem = actor.items.find(
    (i) => i.getFlag(MODULE_ID, "isSpellPointsResource") || i.name.toLowerCase() === "spell points"
  );

  if (spItem && spItem.system?.uses) {
    const spent = spItem.system.uses.spent ?? 0;
    await spItem.update({
      "system.uses.max": String(maxSP),
      "system.uses.spent": Math.min(spent, maxSP)
    });
  }
}

/**
 * Register Voice/Wisdoms and Arcanist Spell Points hooks.
 */
export function registerVoiceAndSpellPointsHooks() {
  // Sync Spell Points on Arcanist level up
  Hooks.on("updateItem", async (item, changes, options, userId) => {
    if (game.user.id !== userId) return;
    if (!game.settings.get(MODULE_ID, "syncSpellPoints")) return;
    if (item.parent?.documentName !== "Actor") return;
    if (item.type === "class" && changes.system?.levels !== undefined) {
      await syncArcanistSpellPoints(item.parent);
    }
  });

  // Handle Body Coat temp HP (10 * PB) when used
  Hooks.on("dnd5e.postUseActivity", async (activity) => {
    const item = activity?.item;
    const actor = item?.actor;
    if (!item || !actor) return;

    const wisdomKey =
      item.getFlag(MODULE_ID, "wisdomKey") ||
      ((item.name || "").toLowerCase().includes("body coat") ? "body-coat" : null);
    if (wisdomKey === "body-coat") {
      const pb = actor.system?.attributes?.prof ?? 2;
      const tempHp = 10 * pb;
      const currentTemp = actor.system?.attributes?.hp?.temp ?? 0;
      if (tempHp > currentTemp) {
        await actor.update({ "system.attributes.hp.temp": tempHp });
        ui.notifications.info(`${actor.name} gains ${tempHp} Temporary HP from Body Coat.`);
      }
    }
  });
}
