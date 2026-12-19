import { Effect } from "effect";
import type { TrainingApiError } from "../../contracts/errors.ts";
import { ExerciseStore, type UpdateExerciseCoefficientsInput } from "../../contracts/exercise.ts";
import { primaryMuscleFromCoefficients, validateCoefficients } from "../helpers.ts";

export const updateExerciseCoefficients = (
  input: UpdateExerciseCoefficientsInput,
): Effect.Effect<void, TrainingApiError, ExerciseStore> =>
  Effect.gen(function* () {
    const store = yield* ExerciseStore;
    const orderedMuscles = yield* store.listOrderedMuscleIds();
    const coeffs = yield* validateCoefficients(input.coefficients);
    const primary = primaryMuscleFromCoefficients(coeffs, orderedMuscles);

    yield* store.updateExerciseCoefficients({
      exerciseId: input.exerciseId,
      primaryMuscle: primary,
      familyId: input.familyId,
      coefficients: coeffs,
    });
  });
