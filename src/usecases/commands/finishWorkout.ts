import { Effect } from "effect";
import type { TrainingApiError } from "../../contracts/errors.ts";
import { type FinishWorkoutInput, WorkoutWriter } from "../../contracts/workout.ts";

export const finishWorkout = (
  input: FinishWorkoutInput,
): Effect.Effect<void, TrainingApiError, WorkoutWriter> =>
  WorkoutWriter.use((writer) => writer.finishWorkout(input.sessionId));
