import { Effect } from "effect";
import { TrainingApiError } from "../contracts/errors.ts";
import type { ExerciseMuscleCoefficientDto } from "../contracts/exercise.ts";
import type { MuscleGroup } from "../domain/index.ts";

export const slugWithTime = (name: string): string => {
  const slug = name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");
  return `${slug || "item"}-${Date.now()}`;
};

export const validateCoefficients = (
  coefficients: readonly ExerciseMuscleCoefficientDto[],
): Effect.Effect<readonly ExerciseMuscleCoefficientDto[], TrainingApiError> =>
  Effect.gen(function* () {
    const validValues = new Set([0.5, 0.75, 1]);
    let hasPrimary = false;
    for (const entry of coefficients) {
      if (entry.coefficient === 0) {
        continue;
      }
      if (!validValues.has(entry.coefficient)) {
        return yield* Effect.fail(
          new TrainingApiError({ message: `invalid coefficient: ${entry.coefficient}` }),
        );
      }
      if (entry.coefficient === 1) {
        hasPrimary = true;
      }
    }
    if (!hasPrimary) {
      return yield* Effect.fail(
        new TrainingApiError({ message: "choose at least one muscle with coefficient 1.0" }),
      );
    }
    return coefficients.filter((c) => c.coefficient > 0);
  });

export const primaryMuscleFromCoefficients = (
  coefficients: readonly ExerciseMuscleCoefficientDto[],
  orderedMuscles: readonly MuscleGroup[],
): MuscleGroup => {
  for (const muscle of orderedMuscles) {
    const found = coefficients.find((c) => c.muscle === muscle && c.coefficient === 1);
    if (found) {
      return found.muscle;
    }
  }
  return (
    coefficients.find((c) => c.coefficient === 1)?.muscle ?? coefficients[0]?.muscle ?? "chest"
  );
};
