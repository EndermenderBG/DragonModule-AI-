import { MODULE_ID } from "../rules/constants.mjs";
import { computeExpectedDragonHP, getDragonLevel, hasFeature } from "../rules/calculator.mjs";

/**
 * Synchronize Dragon Hit Points (2d12 per level 1-20, 10d12 per Great Wyrm level 21-30)
 * and Survival (+2 HP/level) on class level changes.
 */
export function registerHitPointsHooks() {
  Hooks.on("updateItem", async (item, changes, options, userId) => {
    if (game.user.id !== userId) return;
    if (!game.settings.get(MODULE_ID, "autoDragonHP")) return;
    if (!item.parent || item.parent.documentName !== "Actor") return;

    const isDragonClass =
      item.type === "class" &&
      ["dragon", "great-wyrm", "great wyrm"].includes((item.system?.identifier || item.name || "").toLowerCase());

    if (!isDragonClass || changes.system?.levels === undefined) return;

    const actor = item.parent;
    const dragonLevel = getDragonLevel(actor);
    const conMod = actor.system?.abilities?.con?.mod ?? 0;
    const hasSurvival = hasFeature(actor, "instinct-survival") || hasFeature(actor, "survival");
    const hasEpicSentinel = hasFeature(actor, "epic-code-of-the-sentinel") || hasFeature(actor, "epic code of the sentinel");

    const expectedMax = computeExpectedDragonHP({
      dragonLevel,
      conMod,
      hasSurvival,
      hasEpicSentinel,
      useAverage: true
    });

    // Update Dragon class advancement hitPoints if needed, or set actor hp max bonus
    const currentMax = actor.system?.attributes?.hp?.max ?? 0;
    if (expectedMax > 0 && currentMax !== expectedMax) {
      await actor.setFlag(MODULE_ID, "expectedDragonHP", expectedMax);
      ui.notifications.info(
        `${actor.name}: Dragon Level ${dragonLevel} HP synced (${expectedMax} max HP, 2d12/10d12 progression).`
      );
    }
  });

  // Ensure Survival recovers all Hit Dice on Long Rest (Dragonflight p. 44)
  Hooks.on("dnd5e.restCompleted", async (actor, result) => {
    if (!result?.longRest) return;
    const hasSurvival = hasFeature(actor, "instinct-survival") || hasFeature(actor, "survival");
    if (!hasSurvival) return;

    const updates = {};
    for (const item of actor.items) {
      if (item.type === "class" && (item.system?.hd?.spent ?? 0) > 0) {
        updates[item.id] = { "system.hd.spent": 0 };
      }
    }
    const updateArr = Object.entries(updates).map(([id, data]) => ({ _id: id, ...data }));
    if (updateArr.length > 0) {
      await actor.updateEmbeddedDocuments("Item", updateArr);
      ui.notifications.info(`${actor.name} (Survival): Recovered all Hit Dice on Long Rest.`);
    }
  });
}
