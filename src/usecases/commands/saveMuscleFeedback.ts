import { Effect } from "effect";
import type { TrainingApiError } from "../../contracts/errors.ts";
import { type SaveMuscleFeedbackInput, WorkoutWriter } from "../../contracts/workout.ts";
import { buildMuscleFeedbackSuggestion } from "../../domain/index.ts";

export const saveMuscleFeedback = (
  input: SaveMuscleFeedbackInput,
): Effect.Effect<void, TrainingApiError, WorkoutWriter> =>
  Effect.gen(function* () {
    const writer = yield* WorkoutWriter;
    yield* writer.saveMuscleFeedback(input);
    yield* writer.saveSuggestion({
      sessionId: input.sessionId,
      muscle: input.muscle,
      suggestion: buildMuscleFeedbackSuggestion({
        muscle: input.muscle,
        soreness: input.soreness,
        pump: input.pump,
        workload: input.workload,
      }),
      status: "proposed",
    });
  });
