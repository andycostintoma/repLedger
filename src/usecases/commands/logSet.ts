import { Effect } from "effect";
import { TrainingApiError } from "../../contracts/errors.ts";
import { type LogSetInput, WorkoutWriter } from "../../contracts/workout.ts";

export const logSet = (input: LogSetInput): Effect.Effect<void, TrainingApiError, WorkoutWriter> =>
  Effect.gen(function* () {
    if (input.setIndex <= 0) {
      return yield* Effect.fail(new TrainingApiError({ message: "set index must be positive" }));
    }
    if (input.loadText.trim() === "") {
      return yield* Effect.fail(new TrainingApiError({ message: "load is required" }));
    }
    if (input.reps < 0) {
      return yield* Effect.fail(new TrainingApiError({ message: "reps cannot be negative" }));
    }
    const writer = yield* WorkoutWriter;
    yield* writer.logSet(input);
  });
