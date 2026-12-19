import { Context, type Effect, Schema } from "effect";
import { MuscleGroup } from "../domain/muscles.ts";
import { TrainingMethod } from "../domain/sets.ts";
import type { TrainingApiError } from "./errors.ts";
import { LoggedSetDto } from "./mesocycle.ts";

export const ExerciseFeedbackDto = Schema.Struct({
  painAfter: Schema.NullOr(Schema.Int),
  notes: Schema.NullOr(Schema.String),
});

export const PlannedExerciseDto = Schema.Struct({
  id: Schema.String,
  exerciseId: Schema.String,
  name: Schema.String,
  equipment: Schema.String,
  method: TrainingMethod,
  programmedSets: Schema.Int,
  targetRepRange: Schema.String,
  previousPerformance: Schema.String,
  primaryMuscle: MuscleGroup,
  loggedSets: Schema.Array(LoggedSetDto),
  feedback: Schema.NullOr(ExerciseFeedbackDto),
});
export type PlannedExerciseDto = typeof PlannedExerciseDto.Type;

export const MuscleVolumeFactDto = Schema.Struct({
  muscle: MuscleGroup,
  sessionDirectSets: Schema.Number,
  sessionIndirectSets: Schema.Number,
  sessionEffectiveSets: Schema.Number,
  weekToDateDirectSets: Schema.Number,
  weekToDateIndirectSets: Schema.Number,
  weekToDateEffectiveSets: Schema.Number,
});

export const MuscleFeedbackDto = Schema.Struct({
  muscle: MuscleGroup,
  soreness: Schema.NullOr(Schema.Int),
  pump: Schema.NullOr(Schema.Int),
  workload: Schema.NullOr(Schema.Literals(["too-low", "good", "too-high"])),
  notes: Schema.NullOr(Schema.String),
});

export const NextSessionSuggestionDto = Schema.Struct({
  muscle: MuscleGroup,
  suggestion: Schema.String,
  status: Schema.String,
});

export const TodayWorkoutDto = Schema.Struct({
  id: Schema.String,
  sessionId: Schema.String,
  name: Schema.String,
  date: Schema.NullOr(Schema.String),
  status: Schema.String,
  exercises: Schema.Array(PlannedExerciseDto),
  muscles: Schema.Array(MuscleGroup),
  volumeFacts: Schema.Array(MuscleVolumeFactDto),
  muscleFeedback: Schema.Array(MuscleFeedbackDto),
  suggestions: Schema.Array(NextSessionSuggestionDto),
});
export type TodayWorkoutDto = typeof TodayWorkoutDto.Type;

export const LogSetInput = Schema.Struct({
  sessionId: Schema.String,
  templateExerciseId: Schema.String,
  setIndex: Schema.Int,
  loadText: Schema.String,
  reps: Schema.Int,
  notes: Schema.NullOr(Schema.String),
  pain: Schema.NullOr(Schema.Int),
});
export type LogSetInput = typeof LogSetInput.Type;

export const SaveExerciseFeedbackInput = Schema.Struct({
  sessionId: Schema.String,
  templateExerciseId: Schema.String,
  painAfter: Schema.NullOr(Schema.Int),
  notes: Schema.NullOr(Schema.String),
});
export type SaveExerciseFeedbackInput = typeof SaveExerciseFeedbackInput.Type;

export const SaveMuscleFeedbackInput = Schema.Struct({
  sessionId: Schema.String,
  muscle: MuscleGroup,
  soreness: Schema.NullOr(Schema.Int),
  pump: Schema.NullOr(Schema.Int),
  workload: Schema.NullOr(Schema.Literals(["too-low", "good", "too-high"])),
  notes: Schema.NullOr(Schema.String),
});
export type SaveMuscleFeedbackInput = typeof SaveMuscleFeedbackInput.Type;

export const SaveSuggestionInput = Schema.Struct({
  sessionId: Schema.String,
  muscle: MuscleGroup,
  suggestion: Schema.String,
  status: Schema.Literals(["proposed", "accepted", "ignored", "edited"]),
});
export type SaveSuggestionInput = typeof SaveSuggestionInput.Type;

export const FinishWorkoutInput = Schema.Struct({
  sessionId: Schema.String,
});
export type FinishWorkoutInput = typeof FinishWorkoutInput.Type;

export class WorkoutReader extends Context.Service<
  WorkoutReader,
  {
    readonly getTodayWorkout: () => Effect.Effect<TodayWorkoutDto, TrainingApiError>;
  }
>()("repledger/WorkoutReader") {}

export class WorkoutWriter extends Context.Service<
  WorkoutWriter,
  {
    readonly logSet: (input: LogSetInput) => Effect.Effect<void, TrainingApiError>;
    readonly saveExerciseFeedback: (
      input: SaveExerciseFeedbackInput,
    ) => Effect.Effect<
      { readonly exerciseName: string; readonly primaryMuscle: MuscleGroup } | null,
      TrainingApiError
    >;
    readonly saveMuscleFeedback: (
      input: SaveMuscleFeedbackInput,
    ) => Effect.Effect<void, TrainingApiError>;
    readonly saveSuggestion: (input: SaveSuggestionInput) => Effect.Effect<void, TrainingApiError>;
    readonly finishWorkout: (sessionId: string) => Effect.Effect<void, TrainingApiError>;
  }
>()("repledger/WorkoutWriter") {}
