# Dragonflight & Monarchia Homebrew (`dragon-module`)

Foundry VTT v14 / `dnd5e` **5.3.3** module implementing **2CGaming's Dragonflight (Levels 1–30)**, **Dragon Errata**, and **Shen's Arts (Wulong Arts)** — designed to work natively with existing HUDs, `midi-qol`, `dae`, `dnd5e-spellpoints`, `tidy5e-sheet`, `auraeffects`, `vision-5e`, and `sequencer` without custom frontend overrides.

## Features
- **Unaltered CON-Based Scaling:** Automatically scales Size (`Small`–`Immense`), movement speeds, and `Bite` / `Claw` / `Tail` damage & reach based on unaltered Constitution, Body Type (*Wyrm*, *Land Drake*, *Wind Serpent*, *Wyvern*), and Draconic Instinct (*Cunning*, *Power*, *Survival*).
- **2d12 & 10d12 Hit Dice / HP Progression:** Automatically computes Dragon HP for Levels 1–20 (`2d12 + 2×CON`) and Great Wyrm Levels 21–30 (`10d12 + 10×CON`), plus *Survival* (+2 HP/level & full Hit Dice on Long Rest).
- **Age Categories & Caps:** Automatically enforces Ability Score caps (21 / 25 / 28 / 30 / 40), Proficiency Bonus (+2..+8 / +9..+13), Natural Armor (17 / 18 / 19 / 21), and Senses.
- **Soul Doll System (Dragon Errata):** Toggleable same-actor transformation (`Common`–`Legendary`) that tracks Stress Threshold damage, auto-reverts when exceeded, swaps size/Natural Weapons, and grants Paradigm proficiencies.
- **Shen's Arts Form Gating:** All 7 Wulong Arts (Levels 1–3). Automatically suppresses humanoid-only arts in Dragon form while keeping *Void Perception* and *Dantian Breathing* active in both forms.
- **Voice, Wisdoms & Arcanist Spell Points:** `@dragon.dc`, `@dragon.mod`, `@dragon.breathDice`, `@dragon.breathCone`, `@dragon.breathLine` roll data, *Body Coat* temp HP, and `dnd5e-spellpoints` integration (Levels 2–30) + all 18 Appendix Epic Spells.

## Installation (Foundry VTT Setup)
1. Push this repository to `https://github.com/EndermenderBG/DragonModule-AI-`.
2. In Foundry VTT Setup → **Add-on Modules** → **Install Module**, paste the Manifest URL:
   `https://raw.githubusercontent.com/EndermenderBG/DragonModule-AI-/main/module.json`
3. Ensure **libWrapper** is enabled alongside **Dragonflight & Monarchia Homebrew** in your world.

## Plutonium Charactermancer Support
To use **Dragonflight**, **Dragon Errata**, and **Shen's Arts** directly inside **Plutonium's Charactermancer**:
1. Open **Plutonium** → **Homebrew Manager** (or **Configure → Homebrew**).
2. Add the 5etools Homebrew JSON URL:
   `https://raw.githubusercontent.com/EndermenderBG/DragonModule-AI-/main/homebrew/dragonflight-5etools.json`
3. All 34 Dragon Species, `Dragon` (1–20) & `Great Wyrm` (21–30) classes, `Arcanist`/`Knight`/`Imperator` subclasses, Dragon Feats, Wisdoms, Shen's Arts, Items, and 18 Epic Spells will appear in Plutonium's Charactermancer and Importer, and `dragon-module`'s automation hooks will automatically recognize them.
