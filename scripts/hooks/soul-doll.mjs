import { MODULE_ID, SOUL_DOLL_RARITIES } from "../rules/constants.mjs";
import { getDragonParadigm, isShensArtUsable } from "../rules/calculator.mjs";

const SOUL_DOLL_EFFECT_NAME = "Soul Doll Form";

/**
 * Build ActiveEffect changes for Paradigm proficiencies in Soul Doll form (Dragon Errata).
 */
function buildSoulDollChanges(paradigm) {
  const changes = [];
  if (paradigm === "knight") {
    changes.push(
      { key: "system.traits.armorProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "lgt" },
      { key: "system.traits.armorProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "med" },
      { key: "system.traits.armorProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "hvy" },
      { key: "system.traits.armorProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "shl" },
      { key: "system.traits.weaponProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "sim" },
      { key: "system.traits.weaponProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "mar" }
    );
  } else if (paradigm === "arcanist") {
    changes.push(
      { key: "system.traits.armorProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "lgt" },
      { key: "system.traits.weaponProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "sim" }
    );
  } else if (paradigm === "imperator") {
    changes.push(
      { key: "system.traits.armorProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "lgt" },
      { key: "system.traits.weaponProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "sim" },
      { key: "system.traits.weaponProf.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "mar" }
    );
  }
  return changes;
}

/**
 * Toggle Soul Doll transformation on a Dragon actor.
 * @param {Actor} actor
 * @param {Item|null} soulDollItem
 * @param {object} [opts]
 * @param {string} [opts.reason]
 */
export async function toggleSoulDoll(actor, soulDollItem = null, opts = {}) {
  if (!actor) return;
  const current = actor.getFlag(MODULE_ID, "soulDoll") ?? {};
  const entering = !current.active;

  if (entering) {
    const item =
      soulDollItem ||
      actor.items.find((i) => i.getFlag(MODULE_ID, "soulDollRarity") || i.name.toLowerCase().includes("soul doll"));

    const rarityKey = item?.getFlag(MODULE_ID, "soulDollRarity") || "uncommon";
    const spec = SOUL_DOLL_RARITIES[rarityKey] ?? SOUL_DOLL_RARITIES.uncommon;
    const paradigm = getDragonParadigm(actor);

    await actor.setFlag(MODULE_ID, "soulDoll", {
      active: true,
      rarity: rarityKey,
      threshold: spec.threshold === Infinity ? null : spec.threshold,
      damageTaken: 0,
      itemId: item?.id ?? null
    });

    const existingEffect = actor.effects.find((e) => e.name === SOUL_DOLL_EFFECT_NAME);
    if (!existingEffect) {
      await actor.createEmbeddedDocuments("ActiveEffect", [
        {
          name: SOUL_DOLL_EFFECT_NAME,
          img: item?.img || "icons/commodities/treasure/figurine-jade.webp",
          origin: item?.uuid || actor.uuid,
          changes: buildSoulDollChanges(paradigm),
          statuses: ["transformed"]
        }
      ]);
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="dragon-module-card">
        <h3>Soul Doll Activated (${spec.label})</h3>
        <p><strong>${actor.name}</strong> shifts into humanoid form.</p>
        <p>Stress Threshold: <strong>${spec.threshold === Infinity ? "Unlimited (Legendary)" : spec.threshold + " HP"}</strong> | Recovery: ${spec.recovery}</p>
        <p><em>Dragon natural weapons suppressed; Humanoid Shen's Arts &amp; Paradigm proficiencies enabled.</em></p>
      </div>`
    });
  } else {
    const rarityKey = current.rarity || "uncommon";
    const spec = SOUL_DOLL_RARITIES[rarityKey] ?? SOUL_DOLL_RARITIES.uncommon;

    await actor.setFlag(MODULE_ID, "soulDoll", {
      active: false,
      rarity: rarityKey,
      threshold: current.threshold ?? null,
      damageTaken: 0,
      itemId: current.itemId ?? null
    });

    const existingEffects = actor.effects.filter((e) => e.name === SOUL_DOLL_EFFECT_NAME).map((e) => e.id);
    if (existingEffects.length > 0) {
      await actor.deleteEmbeddedDocuments("ActiveEffect", existingEffects);
    }

    // Common Soul Doll disintegrates on revert
    if (spec.singleUse && current.itemId) {
      const dollItem = actor.items.get(current.itemId);
      if (dollItem) {
        await dollItem.delete();
      }
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="dragon-module-card">
        <h3>Soul Doll Reverted${opts.reason ? ` (${opts.reason})` : ""}</h3>
        <p><strong>${actor.name}</strong> returns to true Dragon form.</p>
        ${spec.singleUse ? "<p><em>The Common Soul Doll disintegrates.</em></p>" : `<p>Recovery time: <strong>${spec.recovery}</strong>.</p>`}
      </div>`
    });
  }
}

/**
 * Register Soul Doll Stress Threshold tracking & Shen's Arts form gating hooks.
 */
export function registerSoulDollAndShensArtsHooks() {
  // 1. Track HP loss in Soul Doll form for Stress Threshold
  Hooks.on("preUpdateActor", (actor, changes, options, userId) => {
    if (game.user.id !== userId) return;
    if (!game.settings.get(MODULE_ID, "autoSoulDollStress")) return;

    const newHp = changes.system?.attributes?.hp?.value;
    if (newHp === undefined) return;

    const soulDoll = actor.getFlag(MODULE_ID, "soulDoll");
    if (!soulDoll?.active || !soulDoll.threshold) return;

    const oldHp = actor.system?.attributes?.hp?.value ?? newHp;
    const damage = oldHp - newHp;
    if (damage <= 0) return;

    const totalTaken = (soulDoll.damageTaken ?? 0) + damage;
    options._dragonSoulDollDamage = totalTaken;
  });

  Hooks.on("updateActor", async (actor, changes, options, userId) => {
    if (game.user.id !== userId) return;
    if (options._dragonSoulDollDamage === undefined) return;

    const soulDoll = actor.getFlag(MODULE_ID, "soulDoll");
    if (!soulDoll?.active || !soulDoll.threshold) return;

    const totalTaken = options._dragonSoulDollDamage;
    if (totalTaken >= soulDoll.threshold) {
      await toggleSoulDoll(actor, null, { reason: `Stress Threshold ${soulDoll.threshold} Exceeded` });
    } else {
      await actor.setFlag(MODULE_ID, "soulDoll.damageTaken", totalTaken);
    }
  });

  // 2. Enforce Shen's Arts Form Gating on Activity Use (dnd5e 5.3.3)
  Hooks.on("dnd5e.preUseActivity", (activity, usageConfig, dialogConfig, messageConfig) => {
    const item = activity?.item;
    const actor = item?.actor;
    if (!item || !actor) return true;

    // Soul Doll item activation toggle
    if (item.getFlag(MODULE_ID, "isSoulDollItem")) {
      toggleSoulDoll(actor, item);
      return false;
    }

    if (!game.settings.get(MODULE_ID, "autoShensArtsGating")) return true;

    const artKey = item.getFlag(MODULE_ID, "shensArtKey");
    if (!artKey) return true;

    const isDragonForm = !actor.getFlag(MODULE_ID, "soulDoll.active");
    if (!isShensArtUsable(artKey, isDragonForm)) {
      ui.notifications.warn(
        `${item.name} is a humanoid-body Wulong Art and cannot be used in Dragon form. Activate a Soul Doll first.`
      );
      return false;
    }

    return true;
  });

  // 3. Also block Natural Weapons in Soul Doll form if somehow triggered
  Hooks.on("dnd5e.preUseActivity", (activity) => {
    const item = activity?.item;
    const actor = item?.actor;
    if (!item || !actor) return true;
    if (item.type === "weapon" && item.system?.type?.value === "natural" && actor.getFlag(MODULE_ID, "soulDoll.active")) {
      const natKey = (item.getFlag(MODULE_ID, "naturalWeapon") || item.system?.identifier || "").toLowerCase();
      if (["bite", "claw", "tail"].some((k) => natKey.includes(k))) {
        ui.notifications.warn(`${item.name} is suppressed while in Soul Doll form.`);
        return false;
      }
    }
    return true;
  });
}
