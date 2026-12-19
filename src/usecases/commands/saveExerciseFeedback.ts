import { Effect } from "effect";
import type { TrainingApiError } from "../../contracts/errors.ts";
import { type SaveExerciseFeedbackInput, WorkoutWriter } from "../../contracts/workout.ts";
import { buildPainSuggestion } from "../../domain/index.ts";

export const saveExerciseFeedback = (
  input: SaveExerciseFeedbackInput,
): Effect.Effect<void, TrainingApiError, WorkoutWriter> =>
  Effect.gen(function* () {
    const writer = yield* WorkoutWriter;
    const match = yield* writer.saveExerciseFeedback(input);
    if (input.painAfter !== null && input.painAfter >= 4 && match) {
      yield* writer.saveSuggestion({
        sessionId: input.sessionId,
        muscle: match.primaryMuscle,
        suggestion: buildPainSuggestion(match.exerciseName, match.primaryMuscle, input.painAfter),
        status: "proposed",
      });
    }
  });
