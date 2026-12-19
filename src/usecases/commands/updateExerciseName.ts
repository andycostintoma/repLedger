import { Effect } from "effect";
import { TrainingApiError } from "../../contracts/errors.ts";
import { ExerciseStore, type UpdateExerciseNameInput } from "../../contracts/exercise.ts";

export const updateExerciseName = (
  input: UpdateExerciseNameInput,
): Effect.Effect<void, TrainingApiError, ExerciseStore> =>
  Effect.gen(function* () {
    const name = input.name.trim();
    if (!name) {
      return yield* Effect.fail(new TrainingApiError({ message: "exercise name is required" }));
    }
    const store = yield* ExerciseStore;
    yield* store.updateExerciseName({ exerciseId: input.exerciseId, name });
  });
