import { Effect } from "effect";
import type { TrainingApiError } from "../../contracts/errors.ts";
import { type SaveSuggestionInput, WorkoutWriter } from "../../contracts/workout.ts";

export const saveSuggestion = (
  input: SaveSuggestionInput,
): Effect.Effect<void, TrainingApiError, WorkoutWriter> =>
  WorkoutWriter.use((writer) => writer.saveSuggestion(input));
