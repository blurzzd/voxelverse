import { describe, expect, it } from "vitest";
import { ADVANCED_EFFECT_IDS, EFFECT_REGISTRY, getEffectMeta, isAdvancedEffect } from "./registry";
import { DEFAULT_EFFECT_PARAMS } from "../types";

describe("VoxelVerse 31 Advanced Effects Registry", () => {
  it("registers all 4 classic effects and all 61 advanced effects (65 total)", () => {
    expect(EFFECT_REGISTRY).toHaveLength(65);
    const ids = new Set(EFFECT_REGISTRY.map((e) => e.id));
    expect(ids.size).toBe(65);

    const classic = EFFECT_REGISTRY.filter((e) => e.category === "classic");
    const cinematic = EFFECT_REGISTRY.filter((e) => e.category === "cinematic");
    const expressive = EFFECT_REGISTRY.filter((e) => e.category === "expressive");
    const geometric = EFFECT_REGISTRY.filter((e) => e.category === "geometric");
    const advanced = EFFECT_REGISTRY.filter((e) => e.category === "advanced");

    expect(classic).toHaveLength(4);
    expect(cinematic).toHaveLength(18);
    expect(expressive).toHaveLength(16);
    expect(geometric).toHaveLength(13);
    expect(advanced).toHaveLength(14);
    expect(ADVANCED_EFFECT_IDS.size).toBe(61);
  });

  it("preserves all 4 classic effects as non-advanced defaults", () => {
    for (const classicId of ["karaoke", "kinetic", "typewriter", "highway"] as const) {
      expect(isAdvancedEffect(classicId)).toBe(false);
      expect(getEffectMeta(classicId).category).toBe("classic");
    }
  });

  it("defines valid parameter keys and descriptions for every new effect", () => {
    const validParamKeys = new Set(Object.keys(DEFAULT_EFFECT_PARAMS));
    const newEffects = EFFECT_REGISTRY.filter((e) => e.isNew);
    expect(newEffects).toHaveLength(61);

    for (const effect of newEffects) {
      expect(isAdvancedEffect(effect.id)).toBe(true);
      expect(effect.name.length).toBeGreaterThan(0);
      expect(effect.shortDesc.length).toBeGreaterThan(0);
      expect(effect.description.length).toBeGreaterThan(0);
      expect(effect.controls.length).toBeGreaterThan(0);
      for (const ctrl of effect.controls) {
        expect(validParamKeys.has(ctrl)).toBe(true);
      }
    }
  });
});
