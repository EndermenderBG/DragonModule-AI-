import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateHoardValue,
  computeDragonDCAndMod,
  computeDragonPhysicalProfile,
  computeExpectedDragonHP,
  computeNaturalArmor,
  getAgeCategory,
  getArcanistMaxSpellPoints,
  getDragonLevel,
  getPlanOfAttackDice,
  getProgressionForLevel,
  getTokenDimensionForSize,
  isShensArtUsable
} from "../scripts/rules/calculator.mjs";

describe("Dragonflight & Errata Rules Calculator", () => {
  it("computes dragon level across Dragon and Great Wyrm classes (capped at 30)", () => {
    const actor = {
      items: [
        { type: "class", name: "Dragon", system: { identifier: "dragon", levels: 20 } },
        { type: "class", name: "Great Wyrm", system: { identifier: "great-wyrm", levels: 5 } }
      ]
    };
    assert.equal(getDragonLevel(actor), 25);
  });

  it("maps Age Categories and progression tables for levels 1-30", () => {
    assert.equal(getAgeCategory(1).key, "wyrmling");
    assert.equal(getAgeCategory(7).key, "young");
    assert.equal(getAgeCategory(13).key, "adult");
    assert.equal(getAgeCategory(19).key, "ancient");
    assert.equal(getAgeCategory(21).key, "great-wyrm");

    assert.deepEqual(getProgressionForLevel(1), { pb: 2, breathDice: 2, cone: 15, line: 40 });
    assert.deepEqual(getProgressionForLevel(20), { pb: 8, breathDice: 16, cone: 105, line: 210 });
    assert.deepEqual(getProgressionForLevel(30), { pb: 13, breathDice: 80, cone: 160, line: 300 });
  });

  it("scales size, speeds, and natural weapons by unaltered CON + Instinct + Body Type", () => {
    const base = computeDragonPhysicalProfile(18);
    assert.equal(base.sizeKey, "lg");
    assert.equal(base.walkSpeed, 40);
    assert.equal(base.flySpeed, 80);
    assert.equal(base.bite.dice, "2d8");
    assert.equal(base.bite.reach, 10);
    assert.equal(base.tail.dice, "1d8");

    // Cunning: speed as 1 size larger (Huge -> 40/80, Medium 16 CON -> Large 40/80)
    const cunningMed = computeDragonPhysicalProfile(16, { instinct: "cunning" });
    assert.equal(cunningMed.sizeKey, "med");
    assert.equal(cunningMed.walkSpeed, 40);
    assert.equal(cunningMed.flySpeed, 80);

    // Power: natural weapons as 1 size larger (Large 18 CON -> Huge 2d10 + 2d6 energy)
    const powerLarge = computeDragonPhysicalProfile(18, { instinct: "power" });
    assert.equal(powerLarge.sizeKey, "lg");
    assert.equal(powerLarge.bite.dice, "2d10");
    assert.equal(powerLarge.bite.energyDice, "2d6");

    // Body Types: Land Drake (flightless + 20 burrow), Wyvern (+30 fly), Wind Serpent (hover)
    const landDrake = computeDragonPhysicalProfile(18, { bodyType: "land-drake" });
    assert.equal(landDrake.flySpeed, 0);
    assert.equal(landDrake.burrowSpeed, 20);

    const wyvern = computeDragonPhysicalProfile(18, { bodyType: "wyvern" });
    assert.equal(wyvern.flySpeed, 110);

    const windSerpent = computeDragonPhysicalProfile(18, { bodyType: "wind-serpent" });
    assert.equal(windSerpent.hover, true);

    // Small but Fierce caps size at Medium
    const smallButFierce = computeDragonPhysicalProfile(24, { smallButFierce: true });
    assert.equal(smallButFierce.sizeKey, "med");

    // Immensity (CON 35): +10 ft reach bonus
    const immense = computeDragonPhysicalProfile(35, { enhancedNaturalWeaponry: true });
    assert.equal(immense.isImmense, true);
    assert.equal(immense.bite.dice, "5d12");
    assert.equal(immense.bite.reach, 25);
  });

  it("computes 2d12 (1-20) and 10d12 (21-30) expected Dragon HP", () => {
    // Level 1, CON 16 (+3): 24 + 6 = 30
    assert.equal(computeExpectedDragonHP({ dragonLevel: 1, conMod: 3 }), 30);
    // Level 1 with Survival (+2): 32
    assert.equal(computeExpectedDragonHP({ dragonLevel: 1, conMod: 3, hasSurvival: true }), 32);
    // Level 21, CON 20 (+5): 24+10 + 19*(13+10) + 1*(65+50) = 34 + 437 + 115 = 586
    assert.equal(computeExpectedDragonHP({ dragonLevel: 21, conMod: 5 }), 586);
  });

  it("computes Dragon Save DC and Dragon Modifier", () => {
    const res = computeDragonDCAndMod({
      pb: 5,
      strMod: 6,
      dexMod: 2,
      conMod: 5,
      instinct: "power"
    });
    assert.equal(res.dc, 19);
    assert.equal(res.mod, 11);
  });

  it("computes Natural Armor by Age and Cunning", () => {
    assert.equal(computeNaturalArmor({ dragonLevel: 1, dexMod: 2, instinct: "power" }), 17);
    assert.equal(computeNaturalArmor({ dragonLevel: 13, dexMod: 2, instinct: "survival" }), 19);
    assert.equal(computeNaturalArmor({ dragonLevel: 1, dexMod: 4, instinct: "cunning" }), 17);
    assert.equal(computeNaturalArmor({ dragonLevel: 13, dexMod: 2, instinct: "power", soulDollActive: true }), 12);
  });

  it("allows Shen's Arts in Dragon form except unarmed-only Destruction, and computes Plan of Attack dice", () => {
    assert.equal(isShensArtUsable("void-perception", true), true);
    assert.equal(isShensArtUsable("dantian-breathing", true), true);
    assert.equal(isShensArtUsable("empty-vessel", true), true);
    assert.equal(isShensArtUsable("destruction", true), false);
    assert.equal(isShensArtUsable("destruction", false), true);

    assert.equal(getPlanOfAttackDice(2), "2d10");
    assert.equal(getPlanOfAttackDice(6), "4d10");
    assert.equal(getPlanOfAttackDice(10), "6d10");
    assert.equal(getPlanOfAttackDice(14), "8d10");
    assert.equal(getPlanOfAttackDice(20), "10d10");
    assert.equal(getPlanOfAttackDice(26, true), "30d10");
    assert.equal(getPlanOfAttackDice(6, false, 8), "4d8");
    assert.equal(getPlanOfAttackDice(10, false, 8), "6d8");
    assert.equal(getTokenDimensionForSize("huge"), 3);
  });

  it("computes Arcanist Spell Points and Hoard Value", () => {
    assert.equal(getArcanistMaxSpellPoints(2), 8);
    assert.equal(getArcanistMaxSpellPoints(20), 188);
    assert.equal(getArcanistMaxSpellPoints(30), 359);

    const hoard = calculateHoardValue({
      currency: { pp: 10, gp: 500, sp: 100 },
      items: [
        { rarity: "uncommon", quantity: 2 },
        { rarity: "rare", quantity: 1 }
      ]
    });
    assert.equal(hoard.coinGp, 610);
    assert.equal(hoard.itemGp, 3000);
    assert.equal(hoard.totalGp, 3610);
  });
});
