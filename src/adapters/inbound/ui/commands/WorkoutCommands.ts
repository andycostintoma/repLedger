import { Command, UiSchema } from "@effect/ui";
import { Effect, Schema } from "effect";
import { TrainingService } from "../../../../contracts/TrainingService.ts";
import {
  FinishWorkoutInput,
  LogSetInput,
  SaveMuscleFeedbackInput,
  SaveSuggestionInput,
} from "../../../../contracts/workout.ts";
import { TodayWorkoutQuery } from "../queries/TrainingQueries.ts";

export const WorkoutPageMessage = UiSchema.TaggedEnum({
  UpdatedSetDraft: {
    templateExerciseId: Schema.String,
    field: Schema.Literals(["loadText", "reps", "pain"]),
    value: Schema.String,
  },
  SubmittedSet: {
    sessionId: Schema.String,
    templateExerciseId: Schema.String,
    setIndex: Schema.Int,
  },
  SavedMuscleFeedback: {
    sessionId: Schema.String,
    muscle: Schema.String,
    workload: Schema.Literals(["too-low", "good", "too-high"]),
  },
  UpdatedSuggestionStatus: {
    sessionId: Schema.String,
    muscle: Schema.String,
    suggestion: Schema.String,
    status: Schema.Literals(["accepted", "ignored"]),
  },
  ClickedFinishWorkout: {
    sessionId: Schema.String,
  },
  MutationFailed: { message: Schema.String },
  MutationSucceeded: {},
});

export class LogSetCmd extends Command.Service<LogSetCmd>()("repledger/LogSet", {
  args: LogSetInput.fields,
  success: WorkoutPageMessage,
}) {
  static readonly layer = this.toLayer(
    TrainingService.useSync(
      (t) => (input) =>
        t.logSet(input).pipe(
          Effect.tap(() => TodayWorkoutQuery.invalidate()),
          Effect.as(WorkoutPageMessage.MutationSucceeded()),
          Effect.catch((err) =>
            Effect.succeed(WorkoutPageMessage.MutationFailed({ message: err.message })),
          ),
        ),
    ),
  );
}

export class SaveMuscleFeedbackCmd extends Command.Service<SaveMuscleFeedbackCmd>()(
  "repledger/SaveMuscleFeedback",
  { args: SaveMuscleFeedbackInput.fields, success: WorkoutPageMessage },
) {
  static readonly layer = this.toLayer(
    TrainingService.useSync(
      (t) => (input) =>
        t.saveMuscleFeedback(input).pipe(
          Effect.tap(() => TodayWorkoutQuery.invalidate()),
          Effect.as(WorkoutPageMessage.MutationSucceeded()),
          Effect.catch((err) =>
            Effect.succeed(WorkoutPageMessage.MutationFailed({ message: err.message })),
          ),
        ),
    ),
  );
}

export class SaveSuggestionCmd extends Command.Service<SaveSuggestionCmd>()(
  "repledger/SaveSuggestion",
  { args: SaveSuggestionInput.fields, success: WorkoutPageMessage },
) {
  static readonly layer = this.toLayer(
    TrainingService.useSync(
      (t) => (input) =>
        t.saveSuggestion(input).pipe(
          Effect.tap(() => TodayWorkoutQuery.invalidate()),
          Effect.as(WorkoutPageMessage.MutationSucceeded()),
          Effect.catch((err) =>
            Effect.succeed(WorkoutPageMessage.MutationFailed({ message: err.message })),
          ),
        ),
    ),
  );
}

export class FinishWorkoutCmd extends Command.Service<FinishWorkoutCmd>()(
  "repledger/FinishWorkout",
  { args: FinishWorkoutInput.fields, success: WorkoutPageMessage },
) {
  static readonly layer = this.toLayer(
    TrainingService.useSync(
      (t) => (input) =>
        t.finishWorkout(input).pipe(
          Effect.tap(() => TodayWorkoutQuery.invalidate()),
          Effect.as(WorkoutPageMessage.MutationSucceeded()),
          Effect.catch((err) =>
            Effect.succeed(WorkoutPageMessage.MutationFailed({ message: err.message })),
          ),
        ),
    ),
  );
}
