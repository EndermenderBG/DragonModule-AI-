import { MODULE_ID } from "./rules/constants.mjs";

export function registerSettings() {
  game.settings.register(MODULE_ID, "autoScaleCon", {
    name: "Auto-Scale Size, Speed & Natural Weapons by CON",
    hint: "Automatically updates Dragon actor size, movement speeds, and Bite/Claw/Tail damage and reach based on unaltered Constitution, Body Type, and Draconic Instinct.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });

  game.settings.register(MODULE_ID, "autoDragonProficiency", {
    name: "Use Dragonflight Proficiency Bonus (+2 to +13)",
    hint: "Applies the Dragonflight / Great Wyrm proficiency bonus progression (+2..+8 for levels 1-20, +9..+13 for levels 21-30) and Age Category ability score caps.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });

  game.settings.register(MODULE_ID, "autoDragonHP", {
    name: "Automate 2d12 / 10d12 Dragon Hit Points",
    hint: "Synchronizes Dragon class HP (2d12 per level 1-20, 10d12 per Great Wyrm level 21-30, plus Survival +2/level) when leveling up.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });

  game.settings.register(MODULE_ID, "autoSoulDollStress", {
    name: "Auto-Revert Soul Doll on Stress Threshold",
    hint: "Tracks damage taken while in Soul Doll form and automatically reverts to Dragon form if the Soul Doll's Stress Threshold is reached.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });

  game.settings.register(MODULE_ID, "autoShensArtsGating", {
    name: "Enforce Shen's Arts Form Gating",
    hint: "Automatically suppresses humanoid-only Shen's Arts while in Dragon form (leaving Void Perception and Dantian Breathing active in both forms).",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });

  game.settings.register(MODULE_ID, "syncSpellPoints", {
    name: "Sync Arcanist Spell Points with dnd5e-spellpoints",
    hint: "Keeps Arcanist Spell Points (levels 2-30) synchronized with Advanced Magic - Spell Points System 5e.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });
}
