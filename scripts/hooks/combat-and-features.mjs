import { MODULE_ID } from "../rules/constants.mjs";
import { getDragonLevel, getPlanOfAttackCount, hasFeature } from "../rules/calculator.mjs";

const PLAN_EFFECT_NAME = "Plan of Attack (Flaw Exposed)";

/**
 * Register automations for Imperator Plan of Attack, Monstrous Regeneration,
 * Keeled Scales, Imperial Heavy Armor, and Breath Weapon Recharge.
 */
export function registerCombatAndFeatureHooks() {
  // 1. Imperator Plan of Attack: mark targeted creatures when used
  Hooks.on("dnd5e.postUseActivity", async (activity) => {
    const item = activity?.item;
    const actor = item?.actor;
    if (!item || !actor) return;

    const id = (item.system?.identifier || item.name || "").toLowerCase();
    if (!id.includes("plan-of-attack") && !id.includes("plan of attack")) return;

    const dragonLevel = getDragonLevel(actor);
    const hasDeadly = hasFeature(actor, "deadly-precision") || hasFeature(actor, "deadly precision");
    const diceCount = getPlanOfAttackCount(dragonLevel, hasDeadly);

    const targets = Array.from(game.user.targets ?? []);
    if (targets.length === 0) {
      ui.notifications.info(`Plan of Attack (${diceCount}d10 self / ${diceCount}d8 allies): Target a token first to mark its defense flaw.`);
      return;
    }

    for (const token of targets) {
      const targetActor = token.actor;
      if (!targetActor) continue;

      const existing = targetActor.effects.filter((e) => e.name === PLAN_EFFECT_NAME).map((e) => e.id);
      if (existing.length > 0) await targetActor.deleteEmbeddedDocuments("ActiveEffect", existing);

      await targetActor.createEmbeddedDocuments("ActiveEffect", [
        {
          name: PLAN_EFFECT_NAME,
          img: item.img || "icons/magic/perception/eye-ringed-glow-angry-red.webp",
          origin: actor.uuid,
          duration: { rounds: 1 },
          flags: {
            [MODULE_ID]: {
              planOfAttack: { diceCount, sourceActorUuid: actor.uuid }
            }
          }
        }
      ]);
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="dragon-module-card">
        <h3>Plan of Attack</h3>
        <p><strong>${actor.name}</strong> exposes a flaw in <strong>${targets.map((t) => t.name).join(", ")}</strong>.</p>
        <p>Next weapon hit deals <strong>+${diceCount}d10</strong> (Imperator) or <strong>+${diceCount}d8</strong> (Allies) extra damage.</p>
      </div>`
    });
  });

  // 2. Apply & consume Plan of Attack bonus damage on weapon damage roll
  Hooks.on("dnd5e.preRollDamage", (rollConfig) => {
    const activity = rollConfig?.subject;
    const item = activity?.item;
    const attackerActor = item?.actor;
    if (!item || item.type !== "weapon") return;

    const targets = Array.from(game.user.targets ?? []);
    for (const token of targets) {
      const targetActor = token.actor;
      const planEffect = targetActor?.effects.find((e) => e.name === PLAN_EFFECT_NAME);
      const data = planEffect?.getFlag(MODULE_ID, "planOfAttack");
      if (!data?.diceCount) continue;

      const isImperator = attackerActor?.uuid && attackerActor.uuid === data.sourceActorUuid;
      const bonusDice = `${data.diceCount}d${isImperator ? 10 : 8}`;

      if (Array.isArray(rollConfig.rolls) && rollConfig.rolls[0]?.parts) {
        rollConfig.rolls[0].parts.push(bonusDice);
        ui.notifications.info(`Plan of Attack triggered on ${targetActor.name}: +${bonusDice} damage!`);
        // Consume the mark asynchronously
        planEffect.delete().catch(() => {});
        break;
      }
    }
  });

  // 3. Imperial Dragon Heavy Armor (damage <= 10 reduced to 0)
  Hooks.on("preUpdateActor", (actor, changes, options, userId) => {
    if (game.user.id !== userId) return;
    const newHp = changes.system?.attributes?.hp?.value;
    if (newHp === undefined) return;
    if (!hasFeature(actor, "heavy-armor") && !hasFeature(actor, "heavy armor")) return;

    const oldHp = actor.system?.attributes?.hp?.value ?? newHp;
    const dmg = oldHp - newHp;
    if (dmg > 0 && dmg <= 10) {
      changes.system.attributes.hp.value = oldHp;
      ui.notifications.info(`${actor.name} (Heavy Armor): Negated ${dmg} damage (10 or less).`);
    }
  });

  // 4. Keeled Scales: grant 10 x CON mod Temporary HP on Long Rest
  Hooks.on("dnd5e.restCompleted", async (actor, result) => {
    if (!result?.longRest) return;
    if (!hasFeature(actor, "keeled-scales") && !hasFeature(actor, "keeled scales")) return;

    const conMod = actor.system?.abilities?.con?.mod ?? 0;
    const tempHp = Math.max(0, conMod * 10);
    if (tempHp > (actor.system?.attributes?.hp?.temp ?? 0)) {
      await actor.update({ "system.attributes.hp.temp": tempHp });
      ui.notifications.info(`${actor.name} (Keeled Scales): Gained ${tempHp} Temporary HP.`);
    }
  });

  // 5. Combat turn hooks: Monstrous Regeneration (turn start) & Breath Weapon Recharge (turn end)
  Hooks.on("updateCombat", async (combat, changed) => {
    if (!game.user.isGM || changed.turn === undefined) return;

    // Previous combatant: Breath Weapon Recharge (5-6, or 4-6 with Controlled Breathing)
    const prevId = combat.previous?.combatantId;
    if (prevId) {
      const prevCombatant = combat.combatants.get(prevId);
      const prevActor = prevCombatant?.actor;
      if (prevActor && getDragonLevel(prevActor) > 0) {
        const breathItem = prevActor.items.find(
          (i) => (i.system?.identifier || "").includes("breath-weapon") || i.name.toLowerCase().includes("breath weapon")
        );
        const firstAct = breathItem?.system?.activities ? Object.values(breathItem.system.activities)[0] : null;
        if (firstAct && (firstAct.uses?.spent ?? 0) > 0) {
          const threshold = hasFeature(prevActor, "controlled-breathing") || hasFeature(prevActor, "controlled breathing") ? 4 : 5;
          const roll = await new Roll("1d6").evaluate();
          const recharged = roll.total >= threshold;
          if (recharged) {
            await breathItem.update({ [`system.activities.${firstAct._id}.uses.spent`]: 0 });
          }
          await ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: prevActor }),
            content: `<div class="dragon-module-card">
              <p><strong>${prevActor.name} — Breath Weapon Recharge:</strong> Rolled <strong>${roll.total}</strong> (needs ${threshold}+) → ${recharged ? "<strong>Recharged!</strong>" : "Not recharged."}</p>
            </div>`
          });
        }
      }
    }

    // Current combatant: Monstrous Regeneration (start of turn)
    const currActor = combat.combatant?.actor;
    if (currActor && (hasFeature(currActor, "monstrous-regeneration") || hasFeature(currActor, "monstrous regeneration"))) {
      const hp = currActor.system?.attributes?.hp;
      const conMod = currActor.system?.abilities?.con?.mod ?? 0;
      if (hp && hp.value > 0 && hp.value < hp.max && conMod > 0) {
        const newHp = Math.min(hp.max, hp.value + conMod);
        await currActor.update({ "system.attributes.hp.value": newHp });
        ui.notifications.info(`${currActor.name} (Monstrous Regeneration): Regained ${newHp - hp.value} HP.`);
      }
    }
  });
}
