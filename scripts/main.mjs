import { MODULE_ID } from "./rules/constants.mjs";
import {
  calculateHoardValue,
  computeDragonDCAndMod,
  computeDragonPhysicalProfile,
  computeExpectedDragonHP,
  getAgeCategory,
  getDragonLevel,
  getDragonParadigm
} from "./rules/calculator.mjs";
import { registerSettings } from "./settings.mjs";
import { registerActorScalingHooks } from "./hooks/actor-scaling.mjs";
import { registerHitPointsHooks } from "./hooks/hit-points.mjs";
import { registerSoulDollAndShensArtsHooks, setSoulDollTokenImage, toggleSoulDoll } from "./hooks/soul-doll.mjs";
import { registerCombatAndFeatureHooks } from "./hooks/combat-and-features.mjs";
import {
  configureSpellPointsSettingsForArcanist,
  registerVoiceAndSpellPointsHooks,
  syncArcanistSpellPoints
} from "./hooks/voice-and-spellpoints.mjs";

Hooks.once("init", () => {
  console.log(`${MODULE_ID} | Initializing Dragonflight & Monarchia Homebrew`);
  registerSettings();
  registerActorScalingHooks();
  registerHitPointsHooks();
  registerSoulDollAndShensArtsHooks();
  registerVoiceAndSpellPointsHooks();
  registerCombatAndFeatureHooks();

  game.dragonModule = {
    MODULE_ID,
    toggleSoulDoll,
    setSoulDollTokenImage,
    syncArcanistSpellPoints,
    configureSpellPointsSettingsForArcanist,
    getDragonLevel,
    getDragonParadigm,
    getAgeCategory,
    computeDragonPhysicalProfile,
    computeDragonDCAndMod,
    computeExpectedDragonHP,
    calculateHoardValue,
    getDragonProfile: (actor) => actor?._dragonProfile ?? null
  };
});

Hooks.once("ready", () => {
  if (!game.modules.get("lib-wrapper")?.active) {
    ui.notifications.error(
      "Dragonflight & Monarchia Homebrew requires the 'libWrapper' module to be active."
    );
  }
});
