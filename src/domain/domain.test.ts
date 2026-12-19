import { describe, expect, it } from "@effect/vitest";
import {
  buildMuscleFeedbackSuggestion,
  buildMuscleVolumeFacts,
  buildPainSuggestion,
  formatMuscleLabel,
  loggedSetEquivalents,
  roundVolume,
  suggestExerciseFamilyId,
} from "./index.ts";

describe("training domain", () => {
  it("formats muscle labels cleanly", () => {
    expect(formatMuscleLabel("quads_vasti")).toBe("Quads vasti");
    expect(formatMuscleLabel("triceps_long_head")).toBe("Triceps long head");
  });

  it("computes regular and myo-match set equivalents", () => {
    expect(loggedSetEquivalents("regular", 0)).toBe(0);
    expect(loggedSetEquivalents("regular", 3)).toBe(3);
    expect(loggedSetEquivalents("myo-match", 1)).toBe(1);
    expect(loggedSetEquivalents("myo-match", 2)).toBe(2.5);
    expect(loggedSetEquivalents("myo-match", 3)).toBe(4.5);
    expect(loggedSetEquivalents("myo-match", 4)).toBe(7);
    expect(loggedSetEquivalents("myo-match", 5)).toBe(10);
    expect(loggedSetEquivalents("myo-match", 7)).toBe(10);
  });

  it("computes session and week-to-date muscle volume facts with quarter rounding", () => {
    const facts = buildMuscleVolumeFacts(
      [
        {
          templateExerciseId: "te-1",
          method: "myo-match",
          coefficients: { chest: 1, front_delts: 0.5, triceps_lateral_medial: 0.5 },
        },
        {
          templateExerciseId: "te-2",
          method: "regular",
          coefficients: { front_delts: 1, side_delts: 0.5 },
        },
      ],
      [
        { templateExerciseId: "te-1" },
        { templateExerciseId: "te-1" },
        { templateExerciseId: "te-2" },
        { templateExerciseId: "te-2" },
      ],
      { chest: 4, front_delts: 2 },
      ["front_delts", "side_delts", "chest", "triceps_lateral_medial"],
    );

    const chest = facts.find((f) => f.muscle === "chest");
    expect(chest).toEqual({
      muscle: "chest",
      sessionDirectSets: 2.5,
      sessionIndirectSets: 0,
      sessionEffectiveSets: 2.5,
      weekToDateDirectSets: 2.5,
      weekToDateIndirectSets: 0,
      weekToDateEffectiveSets: 6.5,
    });

    const frontDelts = facts.find((f) => f.muscle === "front_delts");
    expect(frontDelts).toEqual({
      muscle: "front_delts",
      sessionDirectSets: 2,
      sessionIndirectSets: 2.5,
      sessionEffectiveSets: 3.25,
      weekToDateDirectSets: 2,
      weekToDateIndirectSets: 2.5,
      weekToDateEffectiveSets: 5.25,
    });

    expect(roundVolume(2.38)).toBe(2.5);
  });

  it("suggests exercise families from name and equipment", () => {
    expect(suggestExerciseFamilyId("Dumbbell Bench Press", "dumbbell")).toBe(
      "horizontal_press_free_path",
    );
    expect(suggestExerciseFamilyId("Barbell Bench Press", "barbell")).toBe(
      "horizontal_press_fixed_path",
    );
    expect(suggestExerciseFamilyId("Seated Calf Raise", "machine")).toBe("bent_leg_calf_raise");
    expect(suggestExerciseFamilyId("Mystery Exercise", "unknown")).toBeNull();
  });

  it("builds next-session feedback and pain suggestions", () => {
    expect(
      buildMuscleFeedbackSuggestion({
        muscle: "chest",
        soreness: 4,
        pump: 2,
        workload: "good",
      }),
    ).toContain("high soreness");

    expect(buildPainSuggestion("Barbell Squat", "quads_vasti", 6)).toContain("6/10");
  });
});
