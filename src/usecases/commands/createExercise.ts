import { Effect } from "effect";
import { TrainingApiError } from "../../contracts/errors.ts";
import {
  type CreateExerciseInput,
  ExerciseStore,
  type IdResponse,
} from "../../contracts/exercise.ts";
import { primaryMuscleFromCoefficients, slugWithTime, validateCoefficients } from "../helpers.ts";

export const createExercise = (
  input: CreateExerciseInput,
): Effect.Effect<IdResponse, TrainingApiError, ExerciseStore> =>
  Effect.gen(function* () {
    const name = input.name.trim();
    if (!name) {
      return yield* Effect.fail(new TrainingApiError({ message: "exercise name is required" }));
    }

    const store = yield* ExerciseStore;
    const orderedMuscles = yield* store.listOrderedMuscleIds();
    const coeffs = yield* validateCoefficients(
      input.coefficients.length > 0
        ? input.coefficients
        : [{ muscle: input.primaryMuscle, coefficient: 1 }],
    );
    const primary = primaryMuscleFromCoefficients(coeffs, orderedMuscles);
    const id = slugWithTime(name);

    yield* store.createExercise({
      id,
      name,
      primaryMuscle: primary,
      familyId: input.familyId,
      equipment: input.equipment || "unknown",
      coefficients: coeffs,
    });
    return { id };
  });
